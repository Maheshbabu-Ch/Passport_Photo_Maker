let cropper;
const fileInput = document.getElementById("fileInput");
const cropImage = document.getElementById("cropImage");
const downloadBtn = document.getElementById("downloadBtn");

/* Load image */
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = e => {
        cropImage.src = e.target.result;

        if (cropper) cropper.destroy();

        cropper = new Cropper(cropImage, {
            aspectRatio: 35 / 45,
            viewMode: 1,
            autoCropArea: 1,
            dragMode: "move",
            cropBoxResizable: false,
            cropBoxMovable: false,
            movable: true,
            zoomable: true,
            preview: ".preview"
        });
    };
    reader.readAsDataURL(file);
});

/* Download sheet */
downloadBtn.addEventListener("click", downloadSheet);

function downloadSheet() {

    const sheetW = 1800;  // 6 inch
    const sheetH = 1200;  // 4 inch

    const canvas = document.createElement("canvas");
    canvas.width = sheetW;
    canvas.height = sheetH;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Passport photo size (300 DPI)
    const photoW = 401;
    const photoH = 519;

    // Spacing
    const gapX = 24;
    const gapY = 35;

    // Border thickness
    const border = 3;

    // Center grid
    const totalPhotosWidth = 4 * photoW + 3 * gapX;
    const totalPhotosHeight = 2 * photoH + 1 * gapY;

    const startX = (sheetW - totalPhotosWidth) / 2;
    const startY = (sheetH - totalPhotosHeight) / 2;

    // Get cropped high-res image
    const croppedCanvas = cropper.getCroppedCanvas({
        width: photoW,
        height: photoH,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: "high"
    });

    // Draw 8 photos + border
    for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 4; col++) {

            const x = startX + col * (photoW + gapX);
            const y = startY + row * (photoH + gapY);

            ctx.drawImage(croppedCanvas, x, y, photoW, photoH);

            // Border
            ctx.lineWidth = border;
            ctx.strokeStyle = "#000";
            ctx.strokeRect(x, y, photoW, photoH);
        }
    }

    // Cutting lines
    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;
    ctx.setLineDash([15, 10]);

    // Vertical cut lines
    for (let i = 1; i < 4; i++) {
        const lineX = startX + i * (photoW + gapX) - gapX / 2;

        ctx.beginPath();
        ctx.moveTo(lineX, startY - 20);
        ctx.lineTo(lineX, startY + totalPhotosHeight + 20);
        ctx.stroke();
    }

    // Horizontal line
    const lineY = startY + photoH + gapY / 2;

    ctx.beginPath();
    ctx.moveTo(startX - 20, lineY);
    ctx.lineTo(startX + totalPhotosWidth + 20, lineY);
    ctx.stroke();

    // EXTRA GRID LINES
ctx.strokeStyle = "black";
ctx.lineWidth = 2;
ctx.setLineDash([15, 10]);

// Outer left vertical line
ctx.beginPath();
ctx.moveTo(startX - gapX / 2, startY - 20);
ctx.lineTo(startX - gapX / 2, startY + totalPhotosHeight + 20);
ctx.stroke();

// Outer right vertical line
ctx.beginPath();
ctx.moveTo(startX + totalPhotosWidth + gapX / 2, startY - 20);
ctx.lineTo(startX + totalPhotosWidth + gapX / 2, startY + totalPhotosHeight + 20);
ctx.stroke();

// Outer top horizontal line
ctx.beginPath();
ctx.moveTo(startX - 20, startY - gapY / 2);
ctx.lineTo(startX + totalPhotosWidth + 20, startY - gapY / 2);
ctx.stroke();

// Outer bottom horizontal line
ctx.beginPath();
ctx.moveTo(startX - 20, startY + totalPhotosHeight + gapY / 2);
ctx.lineTo(startX + totalPhotosWidth + 20, startY + totalPhotosHeight + gapY / 2);
ctx.stroke();

    const link = document.createElement("a");
    link.download = "passport-sheet-4x6-300dpi.jpg";
    link.href = canvas.toDataURL("image/jpeg", 1.0);
    link.click();
}
