export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-bold">Welcome to MyApp</h1>
      <p className="text-muted-foreground">
        Clean Architecture TypeScript boilerplate with Next.js, TypeSpec, and AI integration.
      </p>
      <div className="mt-4 flex gap-4">
        <a
          href="/items"
          className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-md px-4 py-2"
        >
          View Items
        </a>
      </div>
    </div>
  );
}
