import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Modal } from "../components/Modal";
import { Button } from "../components/Button";
import { DOCUMENTS } from "../utils/constants";

export const Manuals = () => {

  const navigate = useNavigate();

  const [selectedDocument, setSelectedDocument] = useState(null);
  const [search, setSearch] = useState("");

  const filteredDocuments = useMemo(() => {

    return DOCUMENTS.filter((doc) =>
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.description.toLowerCase().includes(search.toLowerCase())
    );

  }, [search]);

  const handleOpenDocument = (doc) => {
    setSelectedDocument(doc);
  };

  const handleCloseModal = () => {
    setSelectedDocument(null);
  };

  const getDocumentColor = (index) => {

    const colors = [
      {
        bg: "bg-blue-50",
        icon: "bg-blue-100 text-blue-600",
        border: "border-blue-200",
        button: "bg-blue-600 hover:bg-blue-700"
      },
      {
        bg: "bg-green-50",
        icon: "bg-green-100 text-green-600",
        border: "border-green-200",
        button: "bg-green-600 hover:bg-green-700"
      },
      {
        bg: "bg-purple-50",
        icon: "bg-purple-100 text-purple-600",
        border: "border-purple-200",
        button: "bg-purple-600 hover:bg-purple-700"
      },
      {
        bg: "bg-yellow-50",
        icon: "bg-yellow-100 text-yellow-600",
        border: "border-yellow-200",
        button: "bg-yellow-500 hover:bg-yellow-600"
      }
    ];

    return colors[index % colors.length];

  };

  return (

    <div className="min-h-screen bg-[#f5f7fb]">

      <Navbar title="Manuales y Documentos" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* HEADER */}

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">

          <div className="flex flex-col lg:flex-row gap-6">

            {/* IZQUIERDA */}

            <div className="flex-1">


              <div className="mb-8">
                <div className="mb-8">

                <h2 className="text-3xl font-black text-gray-900">
                  Manuales y Documentos
                </h2>

                <p className="text-gray-500 mt-2 text-base">
                  Acceda a los manuales y documentos oficiales de la cooperativa
                </p>
                              <div className="mt-8">

                <Button
                  onClick={() => navigate("/dashboard")}
                  variant="outline"
                  fullWidth
                >
                  Volver al Panel
                </Button>

              </div>
                </div>

              </div>

              {/* BUSCADOR */}

              <div className="flex flex-col md:flex-row gap-3 mb-8">

                <div className="relative flex-1">

                  <input
                    type="text"
                    placeholder="Buscar documento..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <svg
                    className="absolute left-4 top-3.5 w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>

                </div>

                <button className="h-12 px-5 rounded-xl border border-gray-200 bg-white flex items-center justify-center gap-2 text-gray-700 font-medium hover:bg-gray-50 transition">

                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414V19l-4 2v-7.293L3.293 7.293A1 1 0 013 6.586V4z"
                    />
                  </svg>

                  Categorías

                </button>

              </div>

              {/* DOCUMENTOS */}

              <div>

                <h3 className="font-bold text-gray-800 mb-5">
                  Documentos Disponibles
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {filteredDocuments.map((doc, index) => {

                    const color = getDocumentColor(index);

                    return (

                      <Card
                        key={doc.id}
                        onClick={() => handleOpenDocument(doc)}
                        className={`cursor-pointer border ${color.border} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-2xl overflow-hidden`}
                      >

                        <div className="p-5">

                          <div className="flex items-start gap-4">

                            {/* ICONO */}

                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color.icon}`}>

                              <svg
                                className="w-7 h-7"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>

                            </div>

                            {/* INFO */}

                            <div className="flex-1">

                              <h3 className="font-bold text-gray-900 text-lg leading-tight">
                                {doc.title}
                              </h3>

                              <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                                {doc.description}
                              </p>

                              <div className="flex items-center justify-between mt-4">

                                <div className="flex items-center gap-3 text-xs text-gray-400">

                                  <span className="flex items-center gap-1">

                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M7 7h10M7 11h10M7 15h6"
                                      />
                                    </svg>

                                    PDF

                                  </span>

                                  <span>1.2 MB</span>

                                </div>

                                <button
                                  className={`w-10 h-10 rounded-xl text-white flex items-center justify-center shadow-md ${color.button}`}
                                >

                                  <svg
                                    className="w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M15 12H9m12 0A9 9 0 113 12a9 9 0 0118 0z"
                                    />
                                  </svg>

                                </button>

                              </div>

                            </div>

                          </div>

                        </div>

                      </Card>

                    );

                  })}

                </div>

              </div>

              {/* DOCUMENTOS RECIENTES */}

              <div className="mt-10">

                <div className="flex items-center justify-between mb-4">

                  <h3 className="font-bold text-gray-800">
                    Documentos Recientes
                  </h3>

                  <button className="text-blue-600 text-sm font-semibold hover:underline">
                    Ver todos
                  </button>

                </div>

                <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden">

                  {filteredDocuments.slice(0, 4).map((doc, index) => (

                    <div
                      key={doc.id}
                      className={`flex items-center justify-between p-4 ${
                        index !== filteredDocuments.slice(0, 4).length - 1
                          ? "border-b"
                          : ""
                      }`}
                    >

                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">

                          <svg
                            className="w-5 h-5 text-blue-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>

                        </div>

                        <div>

                          <p className="font-semibold text-sm text-gray-800">
                            {doc.title}
                          </p>

                          <p className="text-xs text-gray-400">
                            PDF • 1.2 MB
                          </p>

                        </div>

                      </div>

                      <a
                        href={doc.url}
                        download
                        className="text-blue-600 hover:text-blue-700"
                      >

                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v12m0 0l-4-4m4 4l4-4m6 8H2"
                          />
                        </svg>

                      </a>

                    </div>

                  ))}

                </div>

              </div>

              {/* BOTÓN */}

              <div className="mt-8">

                <Button
                  onClick={() => navigate("/dashboard")}
                  variant="outline"
                  fullWidth
                >
                  Volver al Panel
                </Button>

              </div>

            </div>

          </div>

        </div>

      </div>

      {/* MODAL PDF */}

      <Modal
        isOpen={!!selectedDocument}
        onClose={handleCloseModal}
        title={selectedDocument?.title}
        size="xl"
      >

        {selectedDocument && (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* IZQUIERDA */}

            <div className="lg:col-span-1 space-y-4">

              <div className="bg-gray-50 border rounded-2xl p-4">

                <h3 className="font-bold text-gray-900 text-lg">
                  {selectedDocument.title}
                </h3>

                <p className="text-sm text-gray-600 mt-3">
                  {selectedDocument.description}
                </p>

              </div>

              <div className="space-y-3">

                <a
                  href={selectedDocument.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
                >

                  Abrir en nueva pestaña

                </a>

                <a
                  href={selectedDocument.url}
                  download
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold transition"
                >

                  Descargar PDF

                </a>

              </div>

              <div className="bg-white border rounded-2xl p-4">

                <h4 className="font-bold text-gray-800 mb-4">
                  Información del documento
                </h4>

                <div className="space-y-3 text-sm text-gray-600">

                  <div className="flex justify-between">
                    <span>Tipo:</span>
                    <span className="font-medium">PDF</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Tamaño:</span>
                    <span className="font-medium">1.2 MB</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estado:</span>
                    <span className="font-medium text-green-600">
                      Disponible
                    </span>
                  </div>

                </div>

              </div>

            </div>

            {/* PDF */}

            <div className="lg:col-span-2">

              <div className="w-full h-[75vh] rounded-2xl overflow-hidden border bg-gray-100 shadow-inner">

                <iframe
                  src={selectedDocument.url}
                  title={selectedDocument.title}
                  className="w-full h-full"
                />

              </div>

            </div>

          </div>

        )}

      </Modal>

    </div>

  );

};