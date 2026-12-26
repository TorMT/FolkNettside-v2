# three.js for the project scenes

`three-scene.min.js` is three.js 0.180.0 (MIT, https://threejs.org) with `RoomEnvironment`, `GLTFLoader`,
`MeshoptDecoder` and two geometry helpers, bundled so that project pages need no CDN. It holds only what
`src/projects/scene-engine.js` imports. To rebuild it, export those names from an entry file and run:

    npm i three@0.180.0 esbuild
    npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline \
      --outfile=three-scene.min.js --alias:three/addons=./node_modules/three/examples/jsm
