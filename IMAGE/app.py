from flask import Flask, render_template, request, send_from_directory
from PIL import Image, ImageEnhance, ImageFilter
import os
import uuid

app = Flask(__name__)

UPLOAD_FOLDER = "static/uploads"
EDITED_FOLDER = "static/edited"

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(EDITED_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["EDITED_FOLDER"] = EDITED_FOLDER


@app.route("/")
def index():
    return render_template("index.html")


# ---------------- Upload Image ---------------- #

@app.route("/upload", methods=["POST"])
def upload():

    if "image" not in request.files:
        return "No image uploaded", 400

    file = request.files["image"]

    if file.filename == "":
        return "No file selected", 400

    filename = str(uuid.uuid4()) + os.path.splitext(file.filename)[1]

    path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

    file.save(path)

    return filename


# ---------------- Image Processing Function ---------------- #

def process_image(filename, form):

    image_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

    image = Image.open(image_path)

    rotate = int(form.get("rotate", 0))
    brightness = float(form.get("brightness", 1))
    contrast = float(form.get("contrast", 1))
    grayscale = form.get("grayscale", "false")
    blur = form.get("blur", "false")
    flip = form.get("flip", "none")

    # Rotate
    image = image.rotate(-rotate, expand=True)

    # Flip
    if flip == "horizontal":
        image = image.transpose(Image.FLIP_LEFT_RIGHT)

    elif flip == "vertical":
        image = image.transpose(Image.FLIP_TOP_BOTTOM)

    # Brightness
    image = ImageEnhance.Brightness(image).enhance(brightness)

    # Contrast
    image = ImageEnhance.Contrast(image).enhance(contrast)

    # Grayscale
    if grayscale == "true":
        image = image.convert("L")

    # Blur
    if blur == "true":
        image = image.filter(ImageFilter.BLUR)

    return image


# ---------------- Live Preview ---------------- #

@app.route("/preview", methods=["POST"])
def preview():

    filename = request.form["filename"]

    image = process_image(filename, request.form)

    preview_name = "preview_" + filename

    preview_path = os.path.join(app.config["EDITED_FOLDER"], preview_name)

    image.save(preview_path)

    return preview_name


# ---------------- Save Final Image ---------------- #

@app.route("/save", methods=["POST"])
def save():

    filename = request.form["filename"]

    image = process_image(filename, request.form)

    final_name = "edited_" + str(uuid.uuid4()) + ".png"

    save_path = os.path.join(app.config["EDITED_FOLDER"], final_name)

    image.save(save_path)

    return final_name


# ---------------- Download ---------------- #

@app.route("/download/<filename>")
def download(filename):

    return send_from_directory(
        app.config["EDITED_FOLDER"],
        filename,
        as_attachment=True
    )


if __name__ == "__main__":
    app.run(debug=False)