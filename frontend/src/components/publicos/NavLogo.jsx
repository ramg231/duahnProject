export const NavLogo = () => {
  return (
    <nav
      className="bg-white relative overflow-hidden flex items-center justify-center  shadow-lg w-full mx-auto rounded-xl lg:ml-10
        h-[120px] md:h-[200px] lg:h-[200px] max-w-[350px] md:max-w-[600px] lg:max-w-[877px]"
    >
      {/* Camión animado */}
      <div
        className="camion-animado flex items-center w-full h-full"
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          transform: "translateY(-50%)",
          animation: "camionWave 4s linear infinite",
          zIndex: 1,
        }}
      >
        <img
          src="https://i.imgur.com/F4wNHVj.jpeg"
          alt="Camión DUAHN"
           className="w-96 h-96 md:w-64 md:h-52 lg:w-96 lg:h-80 object-contain rounded-xl"
          style={{
            filter: "brightness(1.1)",
            display: "block",
          }}
        />
      </div>
      {/* Animación CSS */}
      <style>
        {`
          @keyframes camionWave {
            0%   { left: -877px; }
            90%  { left: 0px; }
            100% { left: 100vw; }
          }
        `}
      </style>
    </nav>
  );
};
