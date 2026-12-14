interface ContainerProps {
  children: React.ReactNode;
}

export const Container = ({ children }: ContainerProps) => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4">
        {children}
    </div>
  );
};
