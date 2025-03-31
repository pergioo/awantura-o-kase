type Props = {
  title: string;
  children: React.ReactNode;
};

const Card = ({ title, children }: Props) => (
  <div className="  flex flex-col items-center py-3 bg-gray-100 px-4 rounded-md">
    {title}
    {children}
  </div>
);

export { Card };
