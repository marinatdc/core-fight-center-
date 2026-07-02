import Sidebar from "./Sidebar.jsx";

export default function PageShell({ children }) {
  return (
    <div className="min-h-screen bg-background text-on-surface">
      <Sidebar />
      <main className="md:ml-64 min-h-screen flex flex-col">{children}</main>
    </div>
  );
}
