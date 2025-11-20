/**
 * Scene Module - Handles Three.js 3D rendering
 */

class Scene3D {
    constructor(canvasElement) {
        this.canvas = canvasElement;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.currentObjects = [];
        this.sceneData = null;
        
        this.init();
    }

    /**
     * Initialize Three.js scene, camera, renderer, and controls
     */
    init() {
        // Create scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xfafafa);

        // Create camera
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        this.camera.position.set(8, 8, 8);
        this.camera.lookAt(0, 0, 0);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;

        // Add orbit controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 3;
        this.controls.maxDistance = 50;

        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Add grid helper
        const gridHelper = new THREE.GridHelper(20, 20, 0x1d1d1f, 0xe5e5e5);
        gridHelper.material.opacity = 0.15;
        gridHelper.material.transparent = true;
        this.scene.add(gridHelper);

        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());

        // Start animation loop
        this.animate();
    }

    /**
     * Animation loop
     */
    animate() {
        requestAnimationFrame(() => this.animate());
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * Handle window resize
     */
    onWindowResize() {
        const width = this.canvas.clientWidth;
        const height = this.canvas.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    /**
     * Clear all objects from scene
     */
    clearScene() {
        this.currentObjects.forEach(obj => {
            this.scene.remove(obj);
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) obj.material.dispose();
        });
        this.currentObjects = [];
    }

    /**
     * Render scene from JSON data
     * @param {Object} sceneData - Scene data from API
     */
    renderScene(sceneData) {
        this.sceneData = sceneData;
        this.clearScene();

        if (!sceneData || !sceneData.room) {
            console.error('Invalid scene data');
            return;
        }

        // Create room (floor and walls)
        this.createRoom(sceneData.room);

        // Create objects (furniture)
        if (sceneData.objects && Array.isArray(sceneData.objects)) {
            sceneData.objects.forEach(obj => this.createObject(obj));
        }

        // Create doors
        if (sceneData.doors && Array.isArray(sceneData.doors)) {
            sceneData.doors.forEach(door => this.createDoor(door));
        }

        // Create windows
        if (sceneData.windows && Array.isArray(sceneData.windows)) {
            sceneData.windows.forEach(window => this.createWindow(window));
        }

        // Adjust camera to fit scene
        this.fitCameraToScene(sceneData.room);
    }

    /**
     * Create room (floor and walls)
     */
    createRoom(roomData) {
        const { width, length, height } = roomData;

        // Floor
        const floorGeometry = new THREE.PlaneGeometry(width, length);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0xf5f5f7,
            side: THREE.DoubleSide,
            roughness: 0.9,
            metalness: 0.1
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);
        this.currentObjects.push(floor);

        // Walls (as wireframe for visibility)
        const wallMaterial = new THREE.MeshStandardMaterial({
            color: 0x1d1d1f,
            transparent: true,
            opacity: 0.05,
            side: THREE.DoubleSide,
            roughness: 0.9
        });

        // Back wall
        const backWall = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            wallMaterial
        );
        backWall.position.set(0, height / 2, -length / 2);
        this.scene.add(backWall);
        this.currentObjects.push(backWall);

        // Front wall
        const frontWall = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            wallMaterial
        );
        frontWall.position.set(0, height / 2, length / 2);
        frontWall.rotation.y = Math.PI;
        this.scene.add(frontWall);
        this.currentObjects.push(frontWall);

        // Left wall
        const leftWall = new THREE.Mesh(
            new THREE.PlaneGeometry(length, height),
            wallMaterial
        );
        leftWall.position.set(-width / 2, height / 2, 0);
        leftWall.rotation.y = Math.PI / 2;
        this.scene.add(leftWall);
        this.currentObjects.push(leftWall);

        // Right wall
        const rightWall = new THREE.Mesh(
            new THREE.PlaneGeometry(length, height),
            wallMaterial
        );
        rightWall.position.set(width / 2, height / 2, 0);
        rightWall.rotation.y = -Math.PI / 2;
        this.scene.add(rightWall);
        this.currentObjects.push(rightWall);
    }

    /**
     * Clamp furniture position to stay within room boundaries
     */
    clampPositionToRoom(position, dimensions, rotation) {
        const roomData = this.sceneData.room;
        const margin = 0.1; // Small margin from walls
        
        // Calculate effective width and depth based on rotation
        const rotRad = (rotation || 0) * Math.PI / 180;
        const cos = Math.abs(Math.cos(rotRad));
        const sin = Math.abs(Math.sin(rotRad));
        
        // Effective dimensions considering rotation
        const effectiveWidth = dimensions.width * cos + dimensions.depth * sin;
        const effectiveDepth = dimensions.width * sin + dimensions.depth * cos;
        
        // Calculate room boundaries (accounting for furniture size)
        const minX = -(roomData.width / 2) + (effectiveWidth / 2) + margin;
        const maxX = (roomData.width / 2) - (effectiveWidth / 2) - margin;
        const minZ = -(roomData.length / 2) + (effectiveDepth / 2) + margin;
        const maxZ = (roomData.length / 2) - (effectiveDepth / 2) - margin;
        
        // Clamp position
        const clampedX = Math.max(minX, Math.min(maxX, position.x));
        const clampedZ = Math.max(minZ, Math.min(maxZ, position.z));
        
        return {
            x: clampedX,
            y: position.y,
            z: clampedZ
        };
    }

    /**
     * Create a 3D object (furniture)
     */
    createObject(objData) {
        const { position, dimensions, color, rotation } = objData;
        
        // Clamp position to keep furniture within room boundaries
        const clampedPosition = this.clampPositionToRoom(position, dimensions, rotation);
        
        // Create box geometry
        const geometry = new THREE.BoxGeometry(
            dimensions.width,
            dimensions.height,
            dimensions.depth
        );
        
        const material = new THREE.MeshStandardMaterial({
            color: color || 0x8B4513,
            roughness: 0.7,
            metalness: 0.2
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Position (adjust Y to place on floor)
        mesh.position.set(
            clampedPosition.x,
            clampedPosition.y + dimensions.height / 2,
            clampedPosition.z
        );
        
        // Rotation (convert degrees to radians)
        mesh.rotation.y = (rotation || 0) * Math.PI / 180;
        
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add label
        this.addLabel(mesh, objData.type, objData.id);
        
        this.scene.add(mesh);
        this.currentObjects.push(mesh);
    }

    /**
     * Create a door
     */
    createDoor(doorData) {
        const { position, dimensions, color, rotation } = doorData;
        const roomData = this.sceneData.room;
        
        // Create thin door geometry (depth should be very thin for wall-mounted)
        const geometry = new THREE.BoxGeometry(
            dimensions.width,
            dimensions.height,
            0.05  // Very thin depth for flush mounting
        );
        
        const material = new THREE.MeshStandardMaterial({
            color: color || 0x8B4513
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Determine which wall the door is on and orient accordingly
        const wallThreshold = 0.3; // Tolerance for wall detection
        let finalPosition = { ...position };
        let finalRotation = 0;
        
        // Check if on left/right walls (check X position)
        if (Math.abs(position.x - (-roomData.width / 2)) < wallThreshold) {
            // Left wall
            finalPosition.x = -roomData.width / 2;
            finalRotation = Math.PI / 2; // 90 degrees
        } else if (Math.abs(position.x - (roomData.width / 2)) < wallThreshold) {
            // Right wall
            finalPosition.x = roomData.width / 2;
            finalRotation = -Math.PI / 2; // -90 degrees
        }
        // Check if on front/back walls (check Z position)
        else if (Math.abs(position.z - (-roomData.length / 2)) < wallThreshold) {
            // Back wall
            finalPosition.z = -roomData.length / 2;
            finalRotation = 0; // 0 degrees
        } else if (Math.abs(position.z - (roomData.length / 2)) < wallThreshold) {
            // Front wall
            finalPosition.z = roomData.length / 2;
            finalRotation = Math.PI; // 180 degrees
        }
        
        mesh.position.set(
            finalPosition.x,
            position.y + dimensions.height / 2,
            finalPosition.z
        );
        mesh.rotation.y = finalRotation;
        
        // Add label
        const label = this.createTextSprite('DOOR');
        label.position.set(0, dimensions.height / 2 + 0.3, 0);
        mesh.add(label);
        
        this.scene.add(mesh);
        this.currentObjects.push(mesh);
    }

    /**
     * Create a window
     */
    createWindow(windowData) {
        const { position, dimensions, color, rotation } = windowData;
        const roomData = this.sceneData.room;
        
        // Create thin window geometry (depth should be very thin for wall-mounted)
        const geometry = new THREE.BoxGeometry(
            dimensions.width,
            dimensions.height,
            0.05  // Very thin depth for flush mounting
        );
        
        const material = new THREE.MeshStandardMaterial({
            color: color || 0x87CEEB,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Determine which wall the window is on and orient accordingly
        const wallThreshold = 0.3; // Tolerance for wall detection
        let finalPosition = { ...position };
        let finalRotation = 0;
        
        // Check if on left/right walls (check X position)
        if (Math.abs(position.x - (-roomData.width / 2)) < wallThreshold) {
            // Left wall
            finalPosition.x = -roomData.width / 2;
            finalRotation = Math.PI / 2; // 90 degrees
        } else if (Math.abs(position.x - (roomData.width / 2)) < wallThreshold) {
            // Right wall
            finalPosition.x = roomData.width / 2;
            finalRotation = -Math.PI / 2; // -90 degrees
        }
        // Check if on front/back walls (check Z position)
        else if (Math.abs(position.z - (-roomData.length / 2)) < wallThreshold) {
            // Back wall
            finalPosition.z = -roomData.length / 2;
            finalRotation = 0; // 0 degrees
        } else if (Math.abs(position.z - (roomData.length / 2)) < wallThreshold) {
            // Front wall
            finalPosition.z = roomData.length / 2;
            finalRotation = Math.PI; // 180 degrees
        }
        
        mesh.position.set(
            finalPosition.x,
            position.y,
            finalPosition.z
        );
        mesh.rotation.y = finalRotation;
        
        // Add label
        const label = this.createTextSprite('WINDOW');
        label.position.set(0, dimensions.height / 2 + 0.3, 0);
        mesh.add(label);
        
        this.scene.add(mesh);
        this.currentObjects.push(mesh);
    }

    /**
     * Create text sprite for label
     */
    createTextSprite(text) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        
        // Set canvas size
        canvas.width = 512;
        canvas.height = 128;
        
        // Style text
        context.fillStyle = 'rgba(255, 255, 255, 0.95)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = 'Bold 48px Arial';
        context.fillStyle = '#333333';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add text
        context.fillText(text, canvas.width / 2, canvas.height / 2);
        
        // Add border
        context.strokeStyle = '#666666';
        context.lineWidth = 4;
        context.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        
        // Create texture from canvas
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        
        // Create sprite material
        const spriteMaterial = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            opacity: 0.9
        });
        
        // Create sprite
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(1.5, 0.375, 1); // Adjust scale for readability
        
        return sprite;
    }

    /**
     * Add text label above object
     */
    addLabel(mesh, type, id) {
        // Store metadata
        mesh.userData = { type, id };
        
        // Create and position label sprite
        const label = this.createTextSprite(type.toUpperCase());
        
        // Position label above the object
        label.position.set(0, mesh.geometry.parameters.height + 0.5, 0);
        
        // Add label as child of mesh so it moves with the object
        mesh.add(label);
    }

    /**
     * Fit camera to view entire scene
     */
    fitCameraToScene(roomData) {
        const maxDim = Math.max(roomData.width, roomData.length, roomData.height);
        const distance = maxDim * 1.5;
        
        this.camera.position.set(distance, distance * 0.8, distance);
        this.camera.lookAt(0, roomData.height / 2, 0);
        this.controls.target.set(0, roomData.height / 2, 0);
        this.controls.update();
    }

    /**
     * Get current scene data
     */
    getSceneData() {
        return this.sceneData;
    }
}

