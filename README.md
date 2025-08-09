# ClaimIQ Executive Dashboard

An enterprise-grade, all-in-one ClaimIQ dashboard with unified use case launcher for seamless demonstration of five complete use cases.

## ⚠️ IMPORTANT: How to Run the Application ⚠️

### Method 1: Using the Batch File (RECOMMENDED)

1. **Double-click** the `start-app.bat` file in the project root
2. This will automatically:
   - Install all dependencies with the `--force` flag to bypass TypeScript errors
   - Start the development server
   - Open your browser to http://localhost:5173

### Method 2: Using VS Code

1. Open the project in VS Code
2. Press F5 or click the "Run and Debug" button in the sidebar
3. Select "Run start-app.bat" from the dropdown menu
4. This will run the same batch file that installs dependencies and starts the server

### Method 3: Manual Installation and Startup

If the above methods don't work, you can run these commands manually:

```bash
# Install dependencies with force flag to bypass TypeScript errors
npm install --force

# Start the development server
npm run dev
```

Then open your browser to http://localhost:5173

## Troubleshooting

If you encounter the "This site can't be reached" error:

1. Make sure you've installed the dependencies with `npm install --force`
2. Check that port 5173 is not in use by another application
3. Try running the application with the batch file which handles all setup steps
4. If TypeScript errors appear in VS Code, they can be ignored as they don't affect runtime

## Features

- Single Executive Dashboard Page with clean, professional layout
- Five integrated use cases:
  - ClaimIQ Score Generator
  - Coding Accuracy Reviewer
  - Eligibility Analyzer
  - Appeal Auto-Drafter
  - Final Review Report Agent
- Agentic Journey Execution with real-time agent status visualization
- Reusable Modular Components (Atomic Design)
- Enterprise-grade typography and layout grid

## Tech Stack

- React with TypeScript
- Styled Components for styling
- Zustand for state management
- React Router for navigation
- Framer Motion for animations

## Usage

The dashboard provides a unified interface to demonstrate five complete use cases:

1. **ClaimIQ Score Generator**: Generate claim scores and insights based on historical data and patterns.
2. **Coding Accuracy Reviewer**: Review and validate coding accuracy to prevent denials and optimize reimbursement.
3. **Eligibility Analyzer**: Analyze patient eligibility across multiple payers and identify coverage gaps.
4. **Appeal Auto-Drafter**: Automatically generate appeal letters with supporting documentation and rationale.
5. **Final Review Report Agent**: Generate comprehensive review reports with actionable insights and recommendations.

To run a use case:
1. Click the "Run Demo" button on the corresponding use case card
2. View the agent canvas showing real-time agent activity
3. After completion, view the final report with insights and recommendations
4. Download the report in PDF, Markdown, or HTML format

## Color Palette

- Deep Navy Blue (#0B1F3A) - Navigation bar, headers
- Azure Blue (#2F80ED) - Primary buttons, highlights
- AI Lavender (#BDB4F8) - AI panels, assistant modals
- Clinical Teal (#0099A8) - Medical info sections
- Payer Gold (#F2C94C) - Denial spikes, risk heatmaps
- High-Volume Red (#EB5757) - Denials, failed claims
- Charcoal Black (#1C1C1E) - Text titles
- Slate Gray (#4F4F4F) - Subtext, labels
- Cool White (#F8F9FB) - Card backgrounds