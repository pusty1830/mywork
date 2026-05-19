export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
        <div className="text-muted text-xs font-mono tracking-wider">LOADING</div>
      </div>
    </div>
  );
}
