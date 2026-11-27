const credentials = [
  'Engineering at Stellantis and Jaguar Land Rover',
  'MS Automotive Engineering, University of Hertfordshire',
  'Based in Islamabad, working across time zones',
];

export function HeroCredentials() {
  const visible = false;

  if (!visible) return null;

  return (
    <div className="mt-5 border-t border-rule pt-4 min-[75rem]:mt-8 min-[75rem]:pt-6">
      <ul className="grid gap-2 text-[15px] leading-6 text-muted min-[40rem]:grid-cols-3 min-[40rem]:gap-6 min-[75rem]:gap-10">
        {credentials.map((credential) => <li key={credential}>{credential}</li>)}
      </ul>
    </div>
  );
}
