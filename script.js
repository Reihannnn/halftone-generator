
    const upload = document.getElementById("upload");
    const uploadArea = document.getElementById("uploadArea");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    
    const dotSizeInput = document.getElementById("dotSize");
    const spacingInput = document.getElementById("spacing");
    const contrastInput = document.getElementById("contrast");
    const dotColorInput = document.getElementById("dotColor");
    const bgColorInput = document.getElementById("bgColor");
    const resolutionInput = document.getElementById("resolution");
    
    const generateBtn = document.getElementById("generate");
    const downloadBtn = document.getElementById("download");
    const resetBtn = document.getElementById("reset");
    const processing = document.getElementById("processing");
    
    let uploadedImage = null;
    let isProcessing = false;
    
    // Update value displays
    function updateValueDisplays() {
      document.getElementById("dotSizeValue").textContent = dotSizeInput.value + "px";
      document.getElementById("spacingValue").textContent = spacingInput.value + "x";
      document.getElementById("contrastValue").textContent = contrastInput.value;
    }
    
    // Enhanced halftone rendering
    function renderHalftone() {
      if (!uploadedImage || isProcessing) return;
      
      isProcessing = true;
      processing.classList.remove("hidden");
      generateBtn.disabled = true;
      
      setTimeout(() => {
        const scale = parseFloat(resolutionInput.value);
        const dotSize = parseInt(dotSizeInput.value);
        const spacing = parseFloat(spacingInput.value);
        const contrast = parseFloat(contrastInput.value);
        const dotColor = dotColorInput.value;
        const bgColor = bgColorInput.value;
        
        // Calculate optimal canvas size
        const maxSize = 1000;
        const aspectRatio = uploadedImage.width / uploadedImage.height;
        let canvasWidth, canvasHeight;
        
        if (aspectRatio > 1) {
          canvasWidth = Math.min(uploadedImage.width * scale, maxSize);
          canvasHeight = canvasWidth / aspectRatio;
        } else {
          canvasHeight = Math.min(uploadedImage.height * scale, maxSize);
          canvasWidth = canvasHeight * aspectRatio;
        }
        
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        
        // Fill background
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Create temporary canvas for image processing
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");
        
        const gridSize = dotSize * spacing;
        const cols = Math.ceil(canvas.width / gridSize);
        const rows = Math.ceil(canvas.height / gridSize);
        
        tempCanvas.width = cols;
        tempCanvas.height = rows;
        
        // Draw and sample the image
        tempCtx.drawImage(uploadedImage, 0, 0, cols, rows);
        const imageData = tempCtx.getImageData(0, 0, cols, rows);
        const data = imageData.data;
        
        // Clear main canvas and set dot color
        ctx.fillStyle = dotColor;
        
        // Generate halftone dots
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const i = (row * cols + col) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Calculate luminance with proper weights
            const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
            const brightness = Math.pow(luminance / 255, 1 / contrast);
            
            // Calculate dot size based on brightness (darker = bigger dots)
            const dotRadius = (1 - brightness) * (dotSize / 2);
            
            if (dotRadius > 0.5) {
              const x = col * gridSize + gridSize / 2;
              const y = row * gridSize + gridSize / 2;
              
              ctx.beginPath();
              ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        
        // Cleanup
        processing.classList.add("hidden");
        generateBtn.disabled = false;
        downloadBtn.disabled = false;
        isProcessing = false;
      }, 100);
    }
    
    // File upload handling
    uploadArea.addEventListener("click", () => upload.click());
    
    uploadArea.addEventListener("dragover", (e) => {
      e.preventDefault();
      uploadArea.classList.add("dragover");
    });
    
    uploadArea.addEventListener("dragleave", () => {
      uploadArea.classList.remove("dragover");
    });
    
    uploadArea.addEventListener("drop", (e) => {
      e.preventDefault();
      uploadArea.classList.remove("dragover");
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    });
    
    upload.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
      }
    });
    
    function handleFile(file) {
      if (!file.type.startsWith("image/")) {
        alert("Please upload a valid image file.");
        return;
      }
      
      const img = new Image();
      img.src = URL.createObjectURL(file);
      
      img.onload = function() {
        uploadedImage = img;
        generateBtn.disabled = false;
        
        // Show preview
        canvas.width = Math.min(img.width, 400);
        canvas.height = (canvas.width / img.width) * img.height;
        ctx.fillStyle = bgColorInput.value;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        URL.revokeObjectURL(img.src);
      };
    }
    
    // Event listeners
    generateBtn.addEventListener("click", renderHalftone);
    
    [dotSizeInput, spacingInput, contrastInput].forEach(input => {
      input.addEventListener("input", updateValueDisplays);
    });
    
    downloadBtn.addEventListener("click", () => {
      const link = document.createElement("a");
      link.download = `halftone-art-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    });
    
    resetBtn.addEventListener("click", () => {
      uploadedImage = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      generateBtn.disabled = true;
      downloadBtn.disabled = true;
      upload.value = "";
    });
    
    // Initialize
    updateValueDisplays();