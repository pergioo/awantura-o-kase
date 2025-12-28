type Props = {
  title: string;
  children: React.ReactNode;
};

const Card = ({ title, children }: Props) => (
  <div className="flex flex-col justify-between w-full gap-0.5 py-3 bg-gray-100 px-4 rounded-md">
    <span className="text-neutral-500 text-xs uppercase font-semibold">
      {title}
    </span>
    {children}
  </div>
);

export { Card };
