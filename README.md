# Machine vs. Ear: can a CNN recognise everyday sounds as well as people?

![Machine vs. Ear](media/thumbnail.png)

Final project for Stanford's online course **Probability for AI** ([pai.stanford.edu](https://pai.stanford.edu)).

**Question.** On the ESC-50 dataset (2,000 five-second clips, 50 kinds of sound), people name the sound correctly
81.3% of the time (Piczak, 2015). Can a convolutional neural network (CNN), trained from scratch on a laptop GPU, do better?

**Pre-registered guess** (written before looking at any data, see [PREREGISTRATION.md](PREREGISTRATION.md)):
"I'm 60% sure the DNN beats the 81% human accuracy on the locked fold."

**Result on the locked test fold (fold 5, 400 clips, opened once):**

| Model | Accuracy on fold 5 |
|---|---|
| Human listeners (Piczak, 2015) | 0.813 |
| CNN (this project) | **0.767** |
| Softmax logistic regression on 40 MFCC features | 0.405 |
| Gaussian naive Bayes on 40 MFCC features | 0.357 |

From 10,000 bootstrap resamples of the 400 clips, P(CNN accuracy > 0.813) = 0.013, so the guess was wrong:
the CNN came close to people but did not beat them.

**Website:** <https://cmlifgit.github.io/cnn-sound-classification-esc50/>
(interactive charts, playable clips and a step-by-step walk through the course topics).

## Run the notebooks

The ten notebooks in [notebooks/](notebooks) follow the course outline, one step each.
Run them in order: each step saves files (in `data/`, `figures/`, `models/`) that later steps read.
The first notebook you run downloads ESC-50 (about 600 MB) into the project folder by itself.

### Online, in Google Colab (nothing to install)

Click a badge, then **Runtime → Run all**. For steps 7–10 choose **Runtime → Change runtime type → GPU** first
(step 7 trains the CNN: minutes on a GPU, hours on a CPU).

Colab starts empty each session, so run the steps in order within one session; files from an earlier session are gone.

| Step | Course topic | Open |
|---|---|---|
| 1 Explore the clips | Onboarding: probability, conditional probability | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/01_explore.ipynb) |
| 2 Independence of "loud" and "bright" | Week 1: independence | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/02_independence.ipynb) |
| 3 The Bayes alarm | Week 1: Bayes' theorem | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/03_bayes_alarm.ipynb) |
| 4 Gaussian class models | Week 2: random variables | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/04_gaussian.ipynb) |
| 5 Maximum likelihood, naive Bayes | Week 3: maximum likelihood, gradient ascent | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/05_mle_classifier.ipynb) |
| 6 Softmax logistic regression | Week 4: logistic regression | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/06_logistic.ipynb) |
| 7 Neural networks and the CNN (GPU) | Week 5: deep learning | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/07_dnn.ipynb) |
| 8 Calibration (GPU) | Temperature scaling, abstaining | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/08_calibration.ipynb) |
| 9 Lock the model choice (GPU) | Fingerprints before the test | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/09_model_choice.ipynb) |
| 10 The locked test (GPU) | Bootstrap, final answer | [![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/cmlifgit/cnn-sound-classification-esc50/blob/main/notebooks/10_locked_test.ipynb) |

### On your own computer

```bash
git clone https://github.com/cmlifgit/cnn-sound-classification-esc50
cd cnn-sound-classification-esc50
pip install -r requirements.txt
jupyter notebook notebooks
```

Every notebook's first cell finds the project folder through [project_paths.py](project_paths.py), so no folder name needs editing.

### Good to know

- The saved outputs in the notebooks are from the original run. A new run trains a new CNN, so its numbers will differ a little
  (GPU training is not exactly repeatable), and step 9 fingerprints that new model before step 10 opens fold 5.
- Figures 7a–7c in `figures/` come from the first run of step 7c; the model used in steps 8–10 is from the second run.
- Fold 5 is the locked test: nothing was tuned on it. If you change anything and re-run step 10, the result is no longer a locked test.

## The website

The site in [site/](site) is React + Vite, built from `site/app/` (the folder submitted to the course).
To look at it locally:

```bash
cd site
npm install
npm run dev        # then open the address it prints, usually http://localhost:5173
npm run check      # the course's website rules
```

GitHub Pages builds and publishes it by itself on every push to `main` ([.github/workflows/pages.yml](.github/workflows/pages.yml)).

## Not in this repository

- The ESC-50 audio (downloaded by the notebooks from <https://github.com/karolpiczak/ESC-50>)
- The trained model files (`models/`), created by step 7
- The project video and its voice recording

## Use of AI

This project was done together with Claude AI. AI wrote most of the code, analysis and text, and built the website and video.
ElevenLabs was used to synthesise the voice. What I did: outlined the project structure, ran the code and verified the AI's output,
and guided and corrected the AI's actions. Details: [AI-NOTES.md](AI-NOTES.md).

## Acknowledgements

Thank you to Professor Chris Piech, Professor Mehran Sahami and Dr. Kelly Cochran for creating Probability for AI
and offering it free to everyone, and to Section Leader Sinem Erisken for leading the live sections in her own time.

## Licence and credits

- Code: MIT ([LICENSE](LICENSE)).
- Files derived from ESC-50 (`site/app/sounds.json`, `site/app/results.json`, `figures/`, notebook outputs): CC BY-NC 3.0,
  non-commercial use only ([DATA-LICENSE.md](DATA-LICENSE.md)).
- Dataset: K. J. Piczak, "ESC: Dataset for Environmental Sound Classification", ACM Multimedia 2015; clips from Freesound.
- Other sources: [SOURCES.md](SOURCES.md).
