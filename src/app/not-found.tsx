import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[1440px] flex-col items-start justify-center gap-5 px-5 py-24 md:px-8">
      <h1 className="serif text-[clamp(2.5rem,6vw,4.5rem)] leading-none tracking-[-0.02em]">Esta página no existe.</h1>
      <p className="max-w-[44ch] text-muted">
        Puede que el producto ya no esté a la venta o que el enlace tenga un error. La colección completa sigue aquí.
      </p>
      <Link href="/#coleccion" className="btn btn-solid active:scale-[0.97]">
        Ver la colección
      </Link>
    </div>
  );
}
