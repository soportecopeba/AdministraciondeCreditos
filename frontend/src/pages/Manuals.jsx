import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/Card';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { DOCUMENTS } from '../utils/constants';

export const Manuals = () => {
  const navigate = useNavigate();
  const [selectedDocument, setSelectedDocument] = useState(null);

  const handleOpenDocument = (doc) => {
    setSelectedDocument(doc);
  };

  const handleCloseModal = () => {
    setSelectedDocument(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar title="Manuales y Documentos" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Documentos Institucionales
          </h2>
          <p className="text-gray-600 mt-2">
            Acceda a los manuales y documentos oficiales de la cooperativa
          </p>
        </div>

        {/* LISTADO DE DOCUMENTOS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DOCUMENTS.map((doc) => (
            <Card
              key={doc.id}
              onClick={() => handleOpenDocument(doc)}
              className="cursor-pointer hover:shadow-lg transition"
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-7 h-7 text-primary-600"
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
                  <h3 className="text-lg font-semibold text-gray-900">
                    {doc.title}
                  </h3>
                  <p className="text-gray-600 text-sm mt-1">
                    {doc.description}
                  </p>
                  <p className="text-primary-600 text-sm font-medium mt-2">
                    Ver documento →
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-8">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="outline"
            fullWidth
          >
            Volver al Panel
          </Button>
        </div>
      </div>

      {/* MODAL */}
      <Modal
        isOpen={!!selectedDocument}
        onClose={handleCloseModal}
        title={selectedDocument?.title}
        size="xl"
      >
        {selectedDocument && (
          <div>
            {/* INFO */}
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-gray-700">
                {selectedDocument.description}
              </p>
            </div>

            {/* ACCIONES */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <a
                href={selectedDocument.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition"
              >
                Abrir en nueva pestaña
              </a>

              <a
                href={selectedDocument.url}
                download
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-primary-600 text-primary-600 hover:bg-primary-50 transition"
              >
                Descargar PDF
              </a>
            </div>

            {/* VISOR PDF */}
            <div className="w-full h-[600px] border rounded-lg overflow-hidden bg-gray-100">
              <iframe
                src={selectedDocument.url}
                title={selectedDocument.title}
                className="w-full h-full"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
