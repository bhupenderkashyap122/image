let filename = "";

const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const downloadBtn = document.getElementById("downloadBtn");

// ---------- Preview Selected Image ----------

imageInput.addEventListener("change", function () {

    const file = this.files[0];

    if (!file) return;

    preview.src = URL.createObjectURL(file);

    uploadImage();

});

// ---------- Upload Image ----------

async function uploadImage() {

    const file = imageInput.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("image", file);

    try {

        const response = await fetch("/upload", {

            method: "POST",

            body: formData

        });

        filename = await response.text();

        preview.src = "/static/uploads/" + filename + "?t=" + Date.now();

    }

    catch (error) {

        alert("Upload Failed");

    }

}

// ---------- Live Preview ----------

async function updatePreview() {

    if (filename === "") return;

    const formData = new FormData();

    formData.append("filename", filename);
    formData.append("brightness", document.getElementById("brightness").value);
    formData.append("contrast", document.getElementById("contrast").value);
    formData.append("rotate", document.getElementById("rotate").value);
    formData.append("flip", document.getElementById("flip").value);
    formData.append("grayscale", document.getElementById("grayscale").checked);
    formData.append("blur", document.getElementById("blur").checked);

    try {

        const response = await fetch("/preview", {

            method: "POST",

            body: formData

        });

        const img = await response.text();

        preview.src = "/static/edited/" + img + "?t=" + Date.now();

    }

    catch (error) {

        console.log(error);

    }

}

// ---------- Save Final Image ----------

async function saveImage() {

    if (filename === "") {

        alert("Upload an image first.");

        return;

    }

    const formData = new FormData();

    formData.append("filename", filename);
    formData.append("brightness", document.getElementById("brightness").value);
    formData.append("contrast", document.getElementById("contrast").value);
    formData.append("rotate", document.getElementById("rotate").value);
    formData.append("flip", document.getElementById("flip").value);
    formData.append("grayscale", document.getElementById("grayscale").checked);
    formData.append("blur", document.getElementById("blur").checked);

    try {

        const response = await fetch("/save", {

            method: "POST",

            body: formData

        });

        const edited = await response.text();

        preview.src = "/static/edited/" + edited + "?t=" + Date.now();

        downloadBtn.href = "/download/" + edited;

        downloadBtn.style.display = "inline-block";

    }

    catch (error) {

        alert("Save Failed");

    }

}

// ---------- Live Events ----------

document.getElementById("brightness").addEventListener("input", updatePreview);

document.getElementById("contrast").addEventListener("input", updatePreview);

document.getElementById("rotate").addEventListener("input", updatePreview);

document.getElementById("flip").addEventListener("change", updatePreview);

document.getElementById("grayscale").addEventListener("change", updatePreview);

document.getElementById("blur").addEventListener("change", updatePreview);

// ---------- Reset ----------

function resetEditor() {

    imageInput.value = "";

    filename = "";

    preview.src = "";

    downloadBtn.style.display = "none";

    document.getElementById("brightness").value = 1;
    document.getElementById("contrast").value = 1;
    document.getElementById("rotate").value = 0;
    document.getElementById("flip").value = "none";
    document.getElementById("grayscale").checked = false;
    document.getElementById("blur").checked = false;

}

// ---------- Drag & Drop ----------

document.addEventListener("dragover", function (e) {

    e.preventDefault();

});

document.addEventListener("drop", function (e) {

    e.preventDefault();

    if (e.dataTransfer.files.length > 0) {

        imageInput.files = e.dataTransfer.files;

        preview.src = URL.createObjectURL(e.dataTransfer.files[0]);

        uploadImage();

    }

});