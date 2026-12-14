import MagnetLines from './MagnetLines';

export function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute top-[-220px] left-1/2 h-[1300px] w-[1100px] min-[75rem]:left-[calc(50%-1120px)]">
        <img
          src="/assets/field-warm.svg"
          width={1500}
          height={1700}
          alt=""
          className="absolute -inset-[200px] h-[1700px] w-[1500px] max-w-none"
        />
      </div>
      <div className="absolute top-[-220px] left-[calc(100%-450px)] h-[1300px] w-[1100px] min-[75rem]:left-[calc(50%+20px)]">
        <img
          src="/assets/field-cool.svg"
          width={1500}
          height={1700}
          alt=""
          className="absolute -inset-[200px] h-[1700px] w-[1500px] max-w-none"
        />
      </div>
      <div className="absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,black_55%,transparent_95%)]">
        <MagnetLines
          lineColor="#000"
          spacing={30}
          lineWidth={2}
          lineHeight={18}
          mode="orbit"
          shape="line"
          radius={200}
          fade={0.65}
        />
      </div>
      <div className="absolute inset-0 bg-white/1" />
    </div>
  );
}
