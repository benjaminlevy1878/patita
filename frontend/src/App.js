import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GameScreen from "./components/GameScreen";
import MainMenu from "./components/MainMenu";
import HighScores from "./components/HighScores";
import Options from "./components/Options";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/game" element={<GameScreen />} />
          <Route path="/high-scores" element={<HighScores />} />
          <Route path="/options" element={<Options />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;