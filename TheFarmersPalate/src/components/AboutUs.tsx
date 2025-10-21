import { useState } from 'react';

export function AboutUs() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  return (
    <div
      className={`min-h-screen text-center transition-colors ${
        isDarkMode ? 'bg-[#2c3e50] text-[#f1f1f1]' : 'bg-[#0bb808] text-[#333]'
      }`}
    >
      <button
        onClick={toggleDarkMode}
        className="absolute top-10 left-10 px-5 py-2.5 bg-white text-black border-none cursor-pointer rounded-md transition-colors hover:bg-[#001aff] hover:text-white"
      >
        Toggle Dark Mode
      </button>

      <div className="max-w-[800px] mx-auto my-12 px-5 py-5 rounded-lg shadow-lg">
        <div
          className={`p-5 rounded-lg ${
            isDarkMode ? 'bg-[#34495e] text-[#f1f1f1]' : 'bg-[#79e193]'
          }`}
        >
          <h1 className="text-black mb-4">About Us</h1>
          
          <p className="text-lg leading-relaxed mb-4">
            Welcome to Farmer's Market Direct — your online gateway to the freshest
            local harvests!
          </p>

          <p className="text-lg leading-relaxed mb-4">
            We're here to bridge the gap between farmers and food lovers by bringing
            the market experience straight to your screen. With just a few clicks,
            you can pre-order fruits, vegetables, dairy, meats, and more — all
            sourced directly from trusted local farmers.
          </p>

          <p className="text-lg leading-relaxed mb-4">
            No long lines, no middlemen, no guesswork — just fresh, local, and
            honest food delivered from the farm to your table.
          </p>

          <p className="text-lg leading-relaxed mb-4">
            At Farmer's Market Direct, we believe every purchase supports a story —
            the hardworking hands that grow your food and the community that thrives
            because of it. Together, let's make local living simpler, fresher, and
            more sustainable.
          </p>

          <h4 className="text-2xl mb-4">"Shop local. Eat fresh. Support farmers."</h4>
          
          <br />
          
          <p className="text-lg leading-relaxed">
            Contact us at facebook: <br />
            Gabriela Jalina, Jeremiah Mullon, and James Parras<br />
          </p>
        </div>
      </div>
    </div>
  );
}
