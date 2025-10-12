// Draw worlds as neon green rings (outlines) on the minimap
  if (typeof window.worlds !== 'undefined' && Array.isArray(window.worlds)) {
    window.worlds.forEach(world => {
      if (world && world.position && world.geometry && world.geometry.parameters && typeof world.geometry.parameters.radius === 'number') {
        const wx = world.position.x;
        const wz = world.position.z;
        const wradius = world.geometry.parameters.radius;
        const dx = ((wx - playerX) / mapSize) * minimap.width + minimap.width/2;
        const dz = ((wz - playerZ) / mapSize) * minimap.height + minimap.height/2;
        let pixelRadius = (wradius / mapSize) * minimap.width;
        if (pixelRadius < 3) pixelRadius = 3;
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(dx, dz, pixelRadius, 0, 2 * Math.PI);
        ctx.strokeStyle = '#39ff14';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.globalAlpha = 1.0;
        ctx.restore();
      }
    });
  }
  // Draw worlds using their textures, scaled to their size
// Minimap three-state toggle logic
let minimapState = 0; // 0: off, 1: on, 2: on with filenames
document.addEventListener('keydown', function(e) {
  if (e.key === 'm' || e.key === 'M') {
    const minimap = document.getElementById('minimap');
    if (minimap) {
      minimapState = (minimapState + 1) % 3;
      if (minimapState === 0) {
        minimap.style.display = 'none';
      } else {
        minimap.style.display = '';
      }
    }
  }
});
// main.js

// Assuming enemies.js has been included as a script before this file

document.querySelectorAll('.startButton').forEach(button => {
  button.addEventListener('click', (event) => {
    const targetIndex = event.target.getAttribute('data-target');

    // Define both portal and warp target coordinates
    const TargetCoordinates = portalCoordinates[targetIndex];
    const warpTargetCoordinates = warpCoordinates[targetIndex];

    goFullScreen();
    document.querySelectorAll('.startButton').forEach(btn => btn.style.display = 'none');

    // Use either portal or warp target coordinates depending on your game logic
    // Example: initializing with warp target coordinates
    init(TargetCoordinates);
  });
});

function goFullScreen() {
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().then(() => onWindowResize());
  } else if (document.documentElement.mozRequestFullScreen) {
    document.documentElement.mozRequestFullScreen().then(() => onWindowResize());
  } else if (document.documentElement.webkitRequestFullscreen) {
    document.documentElement.webkitRequestFullscreen().then(() => onWindowResize());
  } else if (document.documentElement.msRequestFullscreen) {
    document.documentElement.msRequestFullscreen().then(() => onWindowResize());
  }
}

// Update the renderer and camera on window resize
function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  renderer.setPixelRatio(window.devicePixelRatio);  // Ensures the resolution matches the display
}

// Attach resize event listener
window.addEventListener('resize', onWindowResize, false);

// Modify the init function to accept starting coordinates
function init(startCoordinates) {
  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 50000000); // Increased far clipping plane to include distant stars
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  createPlayer(scene);  // Call function from player.js to create the player-controlled object
  createPortals(scene, renderer);  // Pass renderer to create portals
  createWarps(scene, renderer);  // Pass renderer to create warps
  
  createShapes(scene);  // Call function from shapes.js to create shapes
  
  createEnemies(scene);  // Start spawning enemies from enemies.js

  // Set the camera and player initial positions
  if (startCoordinates) {
    camera.position.set(startCoordinates.x, startCoordinates.y + 2, startCoordinates.z + 4);
    teleportPlayer(spacecraft, startCoordinates.x, startCoordinates.y, startCoordinates.z);
  } else {
    camera.position.set(0, 0, 4);  // Initial camera position if no start coordinates are provided
  }

  const textureLoader = new THREE.TextureLoader();
  bgTexture = textureLoader.load('bg1.png');

  createDust(scene); // Call function from game_objects.js to create dust
  createMoons(scene);  // Call function from moon.js to create moons
  createWorlds(scene);  // Call function from planet.js to create worlds
  createSurfaces(scene);  // Call function from planet.js to create surfaces
  createStars(scene);  // Call function from star.js to create stars
  createAsteroids(scene);  // Call function from asteroids.js to create asteroids
  createNebulas(scene);  // Call function from asteroids.js to create nebulas
  createSmokes(scene);  // Call function from asteroids.js to create smokes
  createBgs(scene);  // Call function from backgrounds.js to create backgrounds

  window.addEventListener('resize', onWindowResize, false);
  window.addEventListener('deviceorientation', handleOrientation, true);

  // Create the HUD for displaying player coordinates
  createHUD();

  animate();
}

function createHUD() {
  const hud = document.createElement('div');
  hud.id = 'hud';
  hud.style.position = 'absolute';
  hud.style.top = '10px';
  hud.style.left = '10px';
  hud.style.color = 'neon green';
  hud.style.fontSize = '8px';
  hud.style.fontFamily = "'Press Start 2P', cursive";
  hud.style.zIndex = '100';
  document.body.appendChild(hud);
}

function updateHUD() {
  const hud = document.getElementById('hud');
  if (hud && spacecraft) {
    hud.innerHTML = `X: ${spacecraft.position.x.toFixed(2)}, Y: ${spacecraft.position.y.toFixed(2)}, Z: ${spacecraft.position.z.toFixed(2)}`;
  }
}

function drawMinimap() {
  const minimap = document.getElementById('minimap');
  if (!minimap || !spacecraft) return;
  const ctx = minimap.getContext('2d');
  ctx.clearRect(0, 0, minimap.width, minimap.height);

  // Define the area of space to show on the minimap
  const mapSize = 1000; // How much of the world to show (in world units)

  // Center of the minimap is the player
  const playerX = spacecraft.position.x;
  const playerZ = spacecraft.position.z;

  // Draw player
  ctx.fillStyle = '#39ff14'; // neon green
  ctx.beginPath();
  ctx.arc(minimap.width/2, minimap.height/2, 20, 0, 2 * Math.PI);
  ctx.fill();

  // Draw AudioPoints from audio_manager.js
  if (typeof points !== 'undefined' && Array.isArray(points)) {
    ctx.globalAlpha = 0.5;
    points.forEach(point => {
      if (typeof point.x === 'number' && typeof point.z === 'number' && typeof point.maxDistance === 'number') {
        const dx = ((point.x - playerX) / mapSize) * minimap.width + minimap.width/2;
        const dz = ((point.z - playerZ) / mapSize) * minimap.height + minimap.height/2;
        // Calculate vertical (Y) distance
        const dy = (spacecraft.position.y - (point.y || 0));
        // If vertical distance is greater than maxDistance, don't draw the ring
        if (Math.abs(dy) > point.maxDistance) return;
        // Calculate effective XZ radius at this Y level
        const effectiveRadius = Math.sqrt(Math.max(0, point.maxDistance * point.maxDistance - dy * dy));
        const diameter = (effectiveRadius / mapSize) * minimap.width * 2;
        // Calculate full 3D distance for color
        const dist = Math.sqrt(
          Math.pow(spacecraft.position.x - point.x, 2) +
          Math.pow(dy, 2) +
          Math.pow(spacecraft.position.z - point.z, 2)
        );
        ctx.strokeStyle = dist < point.maxDistance ? 'red' : '#39ff14';
        ctx.beginPath();
        ctx.arc(dx, dz, diameter/2, 0, 2 * Math.PI);
        ctx.stroke();
        // Draw filename if minimapState === 2
        if (minimapState === 2 && point.audio && point.audio.src) {
          // Extract filename from src (remove path)
          let filename = point.audio.src.split('/').pop();
          if (filename.includes('\\')) filename = filename.split('\\').pop();
          ctx.save();
          ctx.globalAlpha = 1.0;
          ctx.font = '22px monospace'; // less bold
          ctx.fillStyle = dist < point.maxDistance ? 'red' : '#39ff14';
          ctx.textAlign = 'center';
          ctx.fillText(filename, dx, dz - diameter/2 - 10);
          ctx.restore();
        }
      }
    });
    ctx.globalAlpha = 1.0;
  }
}

function animate() {
  requestAnimationFrame(animate);

  updateCameraRotation(); // Smoothly update camera rotation
  updatePortals(renderer, scene, spacecraft);  // Now we pass the player object to update portals
  updatePlayer(pitch, roll, speed);  // Update the player-controlled object

  camera.position.x = spacecraft.position.x;
  camera.position.y = spacecraft.position.y + 2;
  camera.position.z = spacecraft.position.z + 4;  // Adjusted camera distance

  // Move the background texture to create a sense of motion
  if (bgTexture) {
    bgTexture.offset.x -= pitch * speed * 0.01;
    bgTexture.offset.y += roll * speed * 0.01;
  }

  checkPortalCollision(spacecraft);  // Check portal collision
  checkWarpCollision(spacecraft);  // Check warp collision
  checkAsteroidCollision(spacecraft);  // Check asteroid collision
  checkNebulaCollision(spacecraft);  // Check nebula collision
  checkShapeCollision(spacecraft);  // Check shape collision
  checkProximityAndPlaySound(spacecraft.position);  // Check proximity and play sound
  updateDusts(spacecraft);  // Update dusts
  updateEnemies();  // Update enemies and their projectiles
  animateShapes();  // Animate shapes
  updateHUD();  // Update HUD with current coordinates
  drawMinimap(); // Draw the minimap overlay
  renderer.render(scene, camera);
}
