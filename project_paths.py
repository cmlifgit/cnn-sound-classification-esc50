"""Finds the project folder and makes sure the ESC-50 dataset is there.

Every notebook imports PROJECT from this file instead of using a folder name from one computer,
so the notebooks run unchanged on Windows, macOS, Linux and Google Colab.
"""
import os                                        # os = work with folders and files
import shutil                                    # shutil = move and delete whole folders
import urllib.request                            # urllib.request = download a file from the internet
import zipfile                                   # zipfile = unpack a .zip file

PROJECT = os.path.dirname(os.path.abspath(__file__))   # the folder that holds this file = the repository's top folder

ESC50_DIR = os.path.join(PROJECT, "ESC-50")      # where the dataset is expected: ESC-50/audio (2,000 .wav clips) and ESC-50/meta/esc50.csv
ESC50_ZIP_URL = "https://github.com/karolpiczak/ESC-50/archive/refs/heads/master.zip"   # the dataset's official download (about 600 MB, licence CC BY-NC 3.0)


def ensure_esc50():                              # download and unpack ESC-50 once, only if it is not already in the project folder
    if os.path.exists(os.path.join(ESC50_DIR, "meta", "esc50.csv")):   # the label file is there, so the dataset is already in place
        return                                   # nothing to do
    zip_path = os.path.join(PROJECT, "ESC-50-master.zip")   # where the downloaded .zip file is saved for a moment
    print("ESC-50 not found in the project folder: downloading it (about 600 MB, a few minutes) ...")   # tell the reader why the first run is slow
    urllib.request.urlretrieve(ESC50_ZIP_URL, zip_path)   # download the .zip file
    with zipfile.ZipFile(zip_path) as z:         # open the downloaded .zip file
        z.extractall(PROJECT)                    # unpack it; this creates the folder ESC-50-master
    shutil.move(os.path.join(PROJECT, "ESC-50-master"), ESC50_DIR)   # rename ESC-50-master to ESC-50, the name the notebooks use
    os.remove(zip_path)                          # delete the .zip file to free the disk space
    print("ESC-50 is ready in", ESC50_DIR)       # confirm where the dataset now is


ensure_esc50()                                   # run the check as soon as a notebook imports this file
