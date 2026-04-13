import Header from "@/components/layout/Header";

export default function ConsumidorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main style={{ minHeight: "calc(100vh - var(--altura-header))" }}>
        {children}
      </main>
    </>
  );
}
