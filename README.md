# UNLOOP – AI-Powered Product Investigation & Trust Verification

**HackWithAditya 2026 | Aditya Degree College**

UNLOOP is an AI-powered product investigation platform designed to help consumers make more informed purchasing decisions by analysing product images, claims, labels, ingredients and available verification evidence.

Instead of blindly trusting product advertisements and promotional claims, UNLOOP aims to investigate product information and present evidence-based insights through an integrated AI-powered workflow.

## 🚀 Problem Statement

Online shoppers often encounter:
- Misleading product advertisements.
- Unverified product claims.
- Unclear ingredient information.
- Confusing licence and certification details.
- Promotional offers that may not match their actual terms.

Consumers need a simple way to investigate product information before making purchasing decisions.

## 💡 Our Solution

UNLOOP provides an integrated investigation workflow where users can upload product screenshots or images and receive an analysis of available product information.

The platform combines multiple investigation engines and evidence sources to generate structured results.

## ✨ Key Features

- **Product Image Analysis:** Extracts relevant information from uploaded product images.
- **Claim Investigation:** Analyses product-related claims and promotional statements.
- **Evidence Verification:** Searches available evidence to support or challenge claims.
- **Ingredient Analysis:** Extracts and examines visible ingredient information.
- **Licence Investigation:** Helps investigate applicable licence and certification details.
- **Offer Analysis:** Examines promotional offers and identifies information requiring further verification.
- **Voice Interaction:** Supports voice-based interaction through the integrated voice engine.
- **Investigation Reports:** Presents findings with explanations and verification status.

## 🏗️ System Architecture

UNLOOP follows a modular architecture consisting of:

1. Frontend – User interface and product image upload.
2. Backend API – Request handling and application logic.
3. Investigation Engine – Coordinates investigation workflows.
4. AI Engines – Perform specialised product and claim analysis.
5. Evidence Adapter – Connects investigation results with available evidence sources.
6. Knowledge Base – Supports evidence retrieval and information matching.

## 🔄 How It Works

1. User uploads a product image or screenshot.
2. Backend receives and processes the request.
3. Investigation engines analyse available product information.
4. Evidence sources are searched where supported.
5. Findings are evaluated and organised.
6. Results are presented to the user with relevant explanations.

## 🛠️ Technology Stack

Update this section with the exact technologies used in the final implementation.

- Python
- FastAPI
- Machine Learning / AI
- Image Processing
- Natural Language Processing
- Evidence Retrieval
- Frontend Technologies
- Git and GitHub

## 📂 Project Structure

```text
NYMOS-UNLOOP-Aditya-Hackathon/
│
├── backend/
│   ├── engines/
│   │   └── intelligence/
│   ├── knowledge_base/
│   ├── routes/
│   └── ...
│
├── frontend/
│
├── README.md
└── requirements.txt
```

*The structure above is illustrative; update it to match the actual repository.*

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd NYMOS-UNLOOP-Aditya-Hackathon-
```

### 2. Create a Virtual Environment

```bash
python -m venv unloop311
```

### 3. Activate Environment

Windows:

```bash
unloop311\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create a `.env` file and configure the required API keys and application settings.

Never upload API keys, passwords or secret credentials to GitHub.

### 6. Run the Backend

Use the actual application entry point configured in the repository.

## 🔐 Responsible AI & Limitations

UNLOOP is designed to support consumer awareness and product investigation.

- AI-generated findings should not be treated as official regulatory certification.
- Missing evidence does not automatically mean a product is fake.
- Licence verification depends on the availability and reliability of supporting sources.
- Image extraction may be affected by image quality.
- Users should independently confirm important regulatory and safety information through official sources.

## 👥 Team

**Project:** UNLOOP  
**Event:** HackWithAditya 2026  
**Institution:** Aditya Degree College

## 🎯 Vision

To make product information more transparent, accessible and understandable so that consumers can make informed purchasing decisions.

**UNLOOP – Investigate Before You Trust.**
