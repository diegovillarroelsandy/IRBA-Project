export default function Footer() {
  return (
    <footer className="border-t py-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center px-6">
        <div>
          <h3 className="text-2xl font-black">IRBA</h3>

          <p className="text-gray-500 mt-2">
            Muebles metálicos de alta calidad.
          </p>
        </div>

        <p className="text-sm text-gray-500 mt-6 md:mt-0">
          © 2026 IRBA. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
