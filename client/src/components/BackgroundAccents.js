import React from "react";

function BackgroundAccents() {
  return (
    <div className="bg-accents-container">
      {/* Top Left Heart */}
      <svg className="bg-accent float-1" style={{ top: "15%", left: "10%", width: "80px", color: "var(--pink)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      
      {/* Middle Left Question Marks */}
      <svg className="bg-accent float-2" style={{ top: "50%", left: "8%", width: "100px", color: "var(--blue)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" strokeLinecap="round" strokeLinejoin="round"/>
        <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>

      {/* Bottom Left Handshake */}
      <svg className="bg-accent float-3" style={{ top: "80%", left: "12%", width: "90px", color: "var(--purple)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>

      {/* Top Right Sparkles */}
      <svg className="bg-accent float-2" style={{ top: "12%", right: "8%", width: "80px", color: "var(--yellow)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2L15 9l7 3-7 3-3 7-3-7-7-3 7-3z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>

      {/* Middle Right Heart */}
      <svg className="bg-accent float-3" style={{ top: "45%", right: "10%", width: "70px", color: "var(--pink)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      
      {/* Bottom Right Chat Bubble */}
      <svg className="bg-accent float-1" style={{ top: "75%", right: "15%", width: "95px", color: "var(--green)" }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

export default BackgroundAccents;
