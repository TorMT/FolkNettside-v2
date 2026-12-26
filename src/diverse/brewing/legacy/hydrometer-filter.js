(function (global) {
  'use strict';

  const WINDOW_MS = 5 * 60 * 60 * 1000;

  function parseGravityToSpecific(value) {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric <= 0) return NaN;
    return numeric >= 10 ? numeric / 1000 : numeric;
  }

  // The same rows are read many times; parse each time stamp once.
  const timestampCache = new Map();
  function toTimestamp(value) {
    let ts = timestampCache.get(value);
    if (ts === undefined) {
      ts = new Date(value || '').getTime();
      if (!Number.isFinite(ts)) ts = NaN;
      if (timestampCache.size > 50000) timestampCache.clear();
      timestampCache.set(value, ts);
    }
    return ts;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function median(values) {
    const valid = values.filter(Number.isFinite).slice().sort((a, b) => a - b);
    if (!valid.length) return NaN;
    const mid = Math.floor(valid.length / 2);
    if (valid.length % 2) return valid[mid];
    return (valid[mid - 1] + valid[mid]) / 2;
  }

  function average(values) {
    const valid = values.filter(Number.isFinite);
    if (!valid.length) return NaN;
    return valid.reduce((sum, value) => sum + value, 0) / valid.length;
  }

  function spread(values) {
    const valid = values.filter(Number.isFinite);
    if (!valid.length) return NaN;
    return Math.max.apply(null, valid) - Math.min.apply(null, valid);
  }

  /** One pass over the rows: time stamps, and whether they never run backwards. */
  function indexRows(rows) {
    const times = rows.map((row) => toTimestamp(row && row.createdOn));
    let ordered = true;
    for (let i = 1; i < times.length; i += 1) {
      if (!(times[i] >= times[i - 1])) { ordered = false; break; }
    }
    return { rows: rows, times: times, ordered: ordered, start: 0, sg: rows.map(gravityValue),
      temps: rows.map((row) => Number(row && row.temperature)) };
  }

  function nearestNeighbor(index_, index, direction, maxMs) {
    const rows = index_.rows;
    const times = index_.times;
    const currentTs = times[index];
    if (!Number.isFinite(currentTs)) return null;

    for (let i = index + direction; i >= 0 && i < rows.length; i += direction) {
      const ts = times[i];
      if (!Number.isFinite(ts)) continue;
      if (Math.abs(ts - currentTs) > maxMs) break;
      return rows[i];
    }

    return null;
  }

  /**
   * The six first rows within maxMs of this one. With rows in time order the window only
   * moves forward, so the whole series takes one pass. Call with rising indexes.
   */
  function collectNeighbors(index_, index, maxMs) {
    const rows = index_.rows;
    const times = index_.times;
    const currentTs = times[index];
    if (!Number.isFinite(currentTs)) return [];
    let from = 0;
    if (index_.ordered) {
      while (times[index_.start] < currentTs - maxMs) index_.start += 1;
      from = index_.start;
    }
    const found = [];
    for (let i = from; i < rows.length && found.length < 6; i += 1) {
      if (i !== index && Math.abs(times[i] - currentTs) <= maxMs) found.push(i);
      else if (index_.ordered && times[i] > currentTs + maxMs) break;
    }
    return found;
  }

  function gravityValue(row) {
    return parseGravityToSpecific(row && row.gravity);
  }

  function temperatureValue(row) {
    const numeric = Number(row && row.temperature);
    return Number.isFinite(numeric) ? numeric : NaN;
  }

  function normalizeHistory(rows) {
    const present = (Array.isArray(rows) ? rows : []).filter((row) => row && row.createdOn);
    const order = (a, b) => String(a.createdOn).localeCompare(String(b.createdOn));
    for (let i = 1; i < present.length; i += 1) {
      if (present[i - 1].createdOn < present[i].createdOn) continue;
      if (order(present[i - 1], present[i]) > 0) return present.sort(order);
    }
    return present;
  }

  function summarizeRows(rows) {
    const safeRows = Array.isArray(rows) ? rows : [];
    const gravities = safeRows.map(gravityValue).filter(Number.isFinite);
    const temps = safeRows.map(temperatureValue).filter(Number.isFinite);
    const firstTs = safeRows.length ? toTimestamp(safeRows[0].createdOn) : NaN;
    const lastTs = safeRows.length ? toTimestamp(safeRows[safeRows.length - 1].createdOn) : NaN;

    return {
      count: safeRows.length,
      gravityMedian: median(gravities),
      gravityAverage: average(gravities),
      gravitySpread: spread(gravities),
      tempMedian: median(temps),
      tempAverage: average(temps),
      tempSpread: spread(temps),
      durationMs: Number.isFinite(firstTs) && Number.isFinite(lastTs) ? Math.max(0, lastTs - firstTs) : NaN,
    };
  }

  function removeIndexes(rows, indexes) {
    if (!Array.isArray(indexes) || !indexes.length) return rows.slice();
    const blocked = new Set(indexes);
    return rows.filter(function (row, index) {
      return !blocked.has(index);
    });
  }

  function buildIndexRange(start, count) {
    return Array.from({ length: count }, function (_, offset) {
      return start + offset;
    });
  }

  function detectShortEdgeCluster(rows, direction) {
    const safeRows = normalizeHistory(rows);
    if (safeRows.length < 8) return [];

    const maxClusterSize = Math.min(10, Math.max(3, Math.floor(safeRows.length / 4)));
    for (let clusterSize = maxClusterSize; clusterSize >= 2; clusterSize -= 1) {
      const clusterStart = direction === 'start' ? 0 : safeRows.length - clusterSize;
      const baselineStart = direction === 'start' ? clusterSize : Math.max(0, safeRows.length - clusterSize - 8);
      const baselineEnd = direction === 'start' ? Math.min(safeRows.length, clusterSize + 8) : safeRows.length - clusterSize;
      const clusterRows = safeRows.slice(clusterStart, clusterStart + clusterSize);
      const baselineRows = safeRows.slice(baselineStart, baselineEnd);
      if (baselineRows.length < 4) continue;

      const clusterSummary = summarizeRows(clusterRows);
      const baselineSummary = summarizeRows(baselineRows);
      const gravityGap = Math.abs(clusterSummary.gravityMedian - baselineSummary.gravityMedian);
      const baselineStable = Number.isFinite(baselineSummary.gravitySpread) && baselineSummary.gravitySpread <= 0.024;
      const clusterShort = Number.isFinite(clusterSummary.durationMs) && clusterSummary.durationMs <= (12 * 60 * 60 * 1000);
      const tempGap = Math.abs(clusterSummary.tempMedian - baselineSummary.tempMedian);
      const tempChanged = Number.isFinite(tempGap) && tempGap >= 1.2;
      const largeGravityGap = Number.isFinite(gravityGap) && gravityGap >= 0.12;
      const extremeGravityGap = Number.isFinite(gravityGap) && gravityGap >= 0.18;
      const clusterCompact = Number.isFinite(clusterSummary.gravitySpread) && clusterSummary.gravitySpread <= 0.06;

      if (baselineStable && clusterShort && Number.isFinite(gravityGap) && gravityGap >= 0.08) {
        if (
          tempChanged
          || clusterSummary.count <= 3
          || (Number.isFinite(clusterSummary.gravitySpread) && clusterSummary.gravitySpread <= 0.03)
          || (largeGravityGap && clusterSummary.count <= 4 && clusterCompact)
          || extremeGravityGap
          || (largeGravityGap && clusterCompact && clusterSummary.count <= 8)
        ) {
          return buildIndexRange(clusterStart, clusterSize);
        }
      }
    }

    return [];
  }

  /** What the test for a short outlying cluster needs from the rows on either side of it. */
  function sideStats(rows) {
    const gravities = rows.map(gravityValue).filter(Number.isFinite);
    const temps = rows.map(temperatureValue).filter(Number.isFinite);
    return {
      median: median(gravities),
      spread: spread(gravities),
      tempMin: temps.length ? Math.min.apply(null, temps) : Infinity,
      tempMax: temps.length ? Math.max.apply(null, temps) : -Infinity,
    };
  }

  function detectShortTransientClusters(rows) {
    const safeRows = normalizeHistory(rows);
    if (safeRows.length < 12) return [];

    // Every window of five rows is summarised once, however many clusters it borders.
    const cache = new Map();
    const side = (from) => {
      let stats = cache.get(from);
      if (!stats) cache.set(from, stats = sideStats(safeRows.slice(from, from + 5)));
      return stats;
    };

    const drops = new Set();
    for (let start = 2; start < safeRows.length - 4; start += 1) {
      // Fewer than five rows are left of the first ones, so that window is its own.
      const left = start >= 5 ? side(start - 5) : sideStats(safeRows.slice(0, start));
      if (start < 3 || !(left.spread <= 0.022)) continue;
      for (let clusterSize = 2; clusterSize <= 4; clusterSize += 1) {
        const end = start + clusterSize;
        if (end >= safeRows.length - 2) break;
        const right = side(end);
        if (!(right.spread <= 0.022) || safeRows.length - end < 3) continue;
        if (!(Math.abs(left.median - right.median) <= 0.03)) continue;
        const tempMin = Math.min(left.tempMin, right.tempMin);
        const tempMax = Math.max(left.tempMax, right.tempMax);
        if (tempMax - tempMin > 2.4) continue;
        const duration = Math.max(0, toTimestamp(safeRows[end - 1].createdOn) - toTimestamp(safeRows[start].createdOn));
        if (!(duration <= 4 * 60 * 60 * 1000)) continue;
        const clusterMedian = median(safeRows.slice(start, end).map(gravityValue));
        if (Math.min(Math.abs(clusterMedian - left.median), Math.abs(clusterMedian - right.median)) >= 0.05) {
          for (let index = start; index < end; index += 1) drops.add(index);
        }
      }
    }

    return Array.from(drops).sort(function (a, b) { return a - b; });
  }

  function detectExtendedEdgePlateau(rows, direction) {
    const safeRows = normalizeHistory(rows);
    if (safeRows.length < 14) return [];

    for (let clusterSize = Math.min(10, Math.max(4, Math.floor(safeRows.length / 5))); clusterSize >= 4; clusterSize -= 1) {
      const clusterStart = direction === 'start' ? 0 : safeRows.length - clusterSize;
      const clusterRows = safeRows.slice(clusterStart, clusterStart + clusterSize);
      const baselineRows = direction === 'start'
        ? safeRows.slice(clusterSize, Math.min(safeRows.length, clusterSize + 12))
        : safeRows.slice(Math.max(0, safeRows.length - clusterSize - 12), safeRows.length - clusterSize);
      if (baselineRows.length < 6) continue;

      const clusterSummary = summarizeRows(clusterRows);
      const baselineSummary = summarizeRows(baselineRows);
      const gravityGap = Math.abs(clusterSummary.gravityMedian - baselineSummary.gravityMedian);
      const tempGap = Math.abs(clusterSummary.tempMedian - baselineSummary.tempMedian);
      const baselineStable = Number.isFinite(baselineSummary.gravitySpread) && baselineSummary.gravitySpread <= 0.028;
      const clusterStable = Number.isFinite(clusterSummary.gravitySpread) && clusterSummary.gravitySpread <= 0.08;
      const clusterShort = Number.isFinite(clusterSummary.durationMs) && clusterSummary.durationMs <= (12 * 60 * 60 * 1000);
      const tempCompatible = !Number.isFinite(tempGap) || tempGap <= 1.5;

      if (baselineStable && clusterStable && clusterShort && tempCompatible && Number.isFinite(gravityGap) && gravityGap >= 0.12) {
        return buildIndexRange(clusterStart, clusterSize);
      }
    }

    return [];
  }

  /** Smallest, largest and median of the finite values, without a new array for each step. */
  function smallStats(source, indexes, sorted) {
    let n = 0;
    for (let k = 0; k < indexes.length; k += 1) {
      const value = source[indexes[k]];
      if (!Number.isFinite(value)) continue;
      let at = n;
      while (at > 0 && sorted[at - 1] > value) { sorted[at] = sorted[at - 1]; at -= 1; }
      sorted[at] = value;
      n += 1;
    }
    if (!n) return { median: NaN, spread: NaN };
    const mid = n >> 1;
    return { median: n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2, spread: sorted[n - 1] - sorted[0] };
  }

  const scratch = [0, 0, 0, 0, 0, 0];

  function shouldDropGravitySpike(index_, index) {
    const sg = index_.sg[index];
    if (!Number.isFinite(sg)) return false;
    if (sg < 0.85 || sg > 1.35) return true;

    const prev = nearestNeighbor(index_, index, -1, WINDOW_MS);
    const next = nearestNeighbor(index_, index, 1, WINDOW_MS);
    const neighbors = collectNeighbors(index_, index, WINDOW_MS);
    const gravity = smallStats(index_.sg, neighbors, scratch);
    const medianSg = gravity.median;
    const sgSpread = gravity.spread;
    const tempSpread = smallStats(index_.temps, neighbors, scratch).spread;
    const tempStable = !Number.isFinite(tempSpread) || tempSpread <= 2.5;

    if (Number.isFinite(medianSg) && Math.abs(sg - medianSg) >= 0.12) {
      return true;
    }

    if (prev && next) {
      const prevSg = parseGravityToSpecific(prev.gravity);
      const nextSg = parseGravityToSpecific(next.gravity);
      const bridgeSpread = Math.abs(prevSg - nextSg);
      const bridgeMid = (prevSg + nextSg) / 2;
      const candidateJump = Math.abs(sg - bridgeMid);
      if (bridgeSpread <= 0.025 && tempStable && candidateJump >= 0.03) return true;
      if (bridgeSpread <= 0.04 && candidateJump >= 0.05) return true;
      if (candidateJump >= 0.09) return true;
    }

    if (Number.isFinite(medianSg) && Number.isFinite(sgSpread) && sgSpread <= 0.02 && tempStable && Math.abs(sg - medianSg) >= 0.035) {
      return true;
    }

    return false;
  }

  function filterDisplayHistory(rows) {
    let working = normalizeHistory(rows);
    if (working.length < 3) return working;

    for (let pass = 0; pass < 4; pass += 1) {
      const index_ = indexRows(working);
      const filtered = working.filter((row, index) => !shouldDropGravitySpike(index_, index));
      if (filtered.length === working.length) break;
      working = filtered;
      if (working.length < 3) break;
    }

    const transientDrops = detectShortTransientClusters(working);
    if (transientDrops.length) {
      working = removeIndexes(working, transientDrops);
    }

    const leadingPlateauDrops = detectExtendedEdgePlateau(working, 'start');
    if (leadingPlateauDrops.length) {
      working = removeIndexes(working, leadingPlateauDrops);
    }

    const leadingDrops = detectShortEdgeCluster(working, 'start');
    if (leadingDrops.length) {
      working = removeIndexes(working, leadingDrops);
    }

    const trailingPlateauDrops = detectExtendedEdgePlateau(working, 'end');
    if (trailingPlateauDrops.length) {
      working = removeIndexes(working, trailingPlateauDrops);
    }

    const trailingDrops = detectShortEdgeCluster(working, 'end');
    if (trailingDrops.length) {
      working = removeIndexes(working, trailingDrops);
    }

    return working;
  }

  function formatDateInputValue(value) {
    const date = new Date(value || '');
    if (Number.isNaN(date.getTime())) return '';
    const localDate = new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
    return localDate.toISOString().slice(0, 10);
  }

  function startOfDayIso(value) {
    if (!value) return '';
    const date = new Date(value + 'T00:00:00');
    return Number.isNaN(date.getTime()) ? '' : date.toISOString();
  }

  function endOfDayIso(value) {
    if (!value) return '';
    const date = new Date(value + 'T23:59:59');
    return Number.isNaN(date.getTime()) ? '' : date.toISOString();
  }

  function buildWindow(device, viewState) {
    const history = normalizeHistory(device && device.history);
    const firstHistoryAt = device && device.firstHistoryAt ? device.firstHistoryAt : (history[0] && history[0].createdOn) || null;
    const profileStart = device && device.activeProfileSessionStartDate ? device.activeProfileSessionStartDate : null;
    const effectiveStart = profileStart || firstHistoryAt;
    const effectiveEnd = (history[history.length - 1] && history[history.length - 1].createdOn) || null;

    let fromIso = '';
    let toIso = '';
    let label = 'Hele historikken';

    if (viewState && viewState.fromDate) {
      fromIso = startOfDayIso(viewState.fromDate);
      label = viewState.toDate ? 'Valgt datointervall' : 'Fra valgt dato';
    } else if (String(viewState && viewState.days) === 'max') {
      fromIso = effectiveStart || '';
      label = profileStart ? 'Fra profilstart' : 'Hele historikken';
    } else {
      const days = Number(viewState && viewState.days);
      const anchor = effectiveEnd ? new Date(effectiveEnd).getTime() : Date.now();
      fromIso = new Date(anchor - (clamp(days, 1, 3650) * 24 * 60 * 60 * 1000)).toISOString();
      label = 'Siste ' + days + ' dager';
    }

    if (viewState && viewState.toDate) {
      toIso = endOfDayIso(viewState.toDate);
      if (viewState.fromDate) label = 'Valgt datointervall';
    } else {
      toIso = effectiveEnd || '';
    }

    return {
      fromIso,
      toIso,
      firstHistoryAt,
      profileStart,
      effectiveStart,
      effectiveEnd,
      label,
      fromDateValue: viewState && viewState.fromDate ? viewState.fromDate : formatDateInputValue(effectiveStart),
      toDateValue: viewState && viewState.toDate ? viewState.toDate : formatDateInputValue(effectiveEnd),
    };
  }

  function filterRowsByWindow(rows, windowMeta) {
    const startTs = toTimestamp(windowMeta && windowMeta.fromIso);
    const endTs = toTimestamp(windowMeta && windowMeta.toIso);
    return normalizeHistory(rows).filter((row) => {
      const ts = toTimestamp(row && row.createdOn);
      if (!Number.isFinite(ts)) return false;
      if (Number.isFinite(startTs) && ts < startTs) return false;
      if (Number.isFinite(endTs) && ts > endTs) return false;
      return true;
    });
  }

  global.BrewingHydrometerFilter = {
    buildWindow,
    endOfDayIso,
    filterDisplayHistory,
    filterRowsByWindow,
    formatDateInputValue,
    parseGravityToSpecific,
    startOfDayIso,
  };
}(window));
