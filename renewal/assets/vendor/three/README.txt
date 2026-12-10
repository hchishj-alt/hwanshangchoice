three.js 0.170.0 (MIT License, https://github.com/mrdoob/three.js)
출처: https://registry.npmjs.org/three/-/three-0.170.0.tgz
sha256: 4a608a355dcaba72e0e5383cdc814303f5b6060b43c238cdf6932dceb699238d
넣은 파일: build/three.module.min.js, examples/jsm 의 OrbitControls, GLTFLoader, BufferGeometryUtils, RoomEnvironment
GLTFLoader.js 의 '../utils/BufferGeometryUtils.js' 경로만 './BufferGeometryUtils.js' 로 고침.
네 파일의 import 'three' 를 './three.module.min.js' 로 고침 (importmap 없이 열리게).
