# 🍅 3D Pomodoro Timer

An interactive, aesthetically pleasing Pomodoro timer featuring a fully animated 3D tomato mascot. Built with **React**, **Three.js**, and **Vite**, this application aims to make your focus sessions more engaging and delightful.

## ✨ Features

- **Interactive 3D Mascot:** A custom-built Three.js tomato mascot that reacts to your current state. It breathes gently while focusing, smiles during breaks, and excitedly celebrates when a session completes.
- **Classic Pomodoro Technique:** Built-in standard intervals for Focus (25m), Short Break (5m), and Long Break (15m).
- **Session Tracking:** Automatically tracks your completed focus sessions and transitions you to a long break after 4 consecutive focus intervals.
- **Beautiful UI:** Styled with Tailwind CSS v4, featuring a soft, modern color palette and smooth transitions.
- **Performance Optimized:** Uses `React.memo` and optimized Three.js rendering techniques to ensure smooth 60fps animations without draining your battery.

## 🛠️ Tech Stack

- **[React 18](https://react.dev/)** - UI Framework
- **[Three.js](https://threejs.org/)** - 3D Rendering Engine
- **[Vite](https://vitejs.dev/)** - Fast Frontend Build Tool
- **[Tailwind CSS v4](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Lucide React](https://lucide.dev/)** - Beautiful, consistent icons

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/pomodoro-3d.git
   cd pomodoro-3d
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

## 📦 Deployment

This project is optimized and ready to be deployed to [Vercel](https://vercel.com/). 

The easiest way to deploy is by connecting your GitHub repository directly to Vercel. Vercel will automatically detect the Vite configuration and deploy your app with zero additional setup.

Alternatively, you can use the Vercel CLI:
```bash
npm i -g vercel
vercel
```

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
