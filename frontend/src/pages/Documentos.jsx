import { useState, useEffect } from "react";
import { Navbar } from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

import { apiClient } from "../services/api";

const BACKEND_URL =
  import.meta.env.VITE_API_BASE_URL?.replace("/api", "");

export const Documentos = () => {

  /*
  ==================================
  STATES
  ==================================
  */

  useEffect(() => {

  cargarHistorial();

}, []);

  const [codigoAsociado,setCodigoAsociado] =
    useState("");

    const navigate = useNavigate();
    
  const [datosAsociado,setDatosAsociado] =
    useState(null);

  const [modoManual,setModoManual] =
    useState(false);

  const [fecha,setFecha] =
    useState(
      new Date()
      .toISOString()
      .split("T")[0]
    );

  const [pdfGenerado,setPdfGenerado] =
    useState("");

  /*
  ==========
  MANUAL
  ==========
  */

  const [nombreManual,setNombreManual] =
    useState("");

  const [dpiManual,setDpiManual] =
    useState("");

  const [extendidoManual,
    setExtendidoManual] =
      useState("");

  const [historial,setHistorial] =
  useState([]);



  /*
  ==================================
  BUSCAR ASOCIADO
  ==================================
  */

  const buscarAsociado =
  async ()=>{

    try{

      console.log(
        "Buscando:",
        codigoAsociado
      );

      const response =
        await apiClient.get(
        `/v1/documentos/buscar-asociado/${codigoAsociado}`
      );

      console.log(
        "RESPUESTA:",
        response.data
      );

      setDatosAsociado(
        response.data
      );

      setModoManual(false);

    }

    catch(error){

  console.log("ERROR COMPLETO:");
  console.log(error);

  console.log("ERROR RESPONSE:");
  console.log(error.response);

  setDatosAsociado(null);

  setModoManual(true);

}

  };

  /*
  ==================================
  GENERAR DOCUMENTO
  ==================================
  */

  const generarDocumento = async () => {

  try {

    const response =
      await apiClient.post(
        "/v1/pdf/generar",
        {
          codigo_asociado: codigoAsociado,
          fecha,
          nombre_manual: nombreManual,
          dpi_manual: dpiManual,
          extendido_manual: extendidoManual
        }
      );

    console.log(
      "RESPUESTA COMPLETA:",
      response
    );

    if (!response.success) {

      alert(
        response.message || "Error generando PDF"
      );

      return;
    }

    const rutaPdf =
      response.ruta_pdf.replaceAll(
        "\\",
        "/"
      );

    setPdfGenerado(
      rutaPdf
    );

    console.log(
      "PDF GUARDADO:",
      rutaPdf
    );

    alert(
      "Documento generado correctamente"
    );

  }
  catch(error){

    console.error(error);

    alert(
      error.message
    );

  }

};

  /*
  ==================================
  cARGAR HISTORIAL
  ==================================
  */

    const cargarHistorial = async () => {

      try {

        const response =
          await apiClient.get(
            "/v1/documentos/historial"
          );

        console.log(
          "HISTORIAL:",
          response
        );

        console.log(
          "PRIMER REGISTRO:",
          response.data[0]
        );

        setHistorial(
          response.data
        );

      } catch(error){

        console.error(error);

      }

    };
  /*
  ==================================
  UI
  ==================================
  */

  return(

    <div className="min-h-screen bg-slate-100">
      

      <Navbar title="Documentos" />

      <div className="max-w-[1700px] mx-auto px-4 md:px-6 py-6">

        <div className="
          bg-white
          rounded-3xl
          shadow-sm
          border
          border-slate-200
          p-4
          md:p-8
        ">

          <div className="flex justify-between items-center mb-10">
            

            <div>

              <h1 className="
                text-4xl
                font-bold
                text-slate-800
              ">
                Centro de Generación Documental
              </h1>

              <p className="
                text-slate-500
                mt-2
              ">
                Genera, consulta y administra documentos institucionales
              </p>
              

            </div>

            <div className="
              hidden
              md:flex
              w-20
              h-20
              rounded-2xl
              bg-blue-50
              items-center
              justify-center
              text-5xl
            ">

              
              📂
            </div>
            
            

          </div>

              <div className="mb-6">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="bg-blue-500 border border-slate-100 hover:bg-slate-50 px-4 py-2 rounded-xl shadow-sm font-medium">
                  ← Regresar al Dashboard
                </button>
              </div>
          <div className="
            grid
            grid-cols-1
            md:grid-cols-3
            gap-4
            mb-8
            ">

              <div className="
              bg-white
              border
              border-slate-200
              rounded-2xl
              p-4
              flex
              items-center
              gap-4
              ">
                <div className="
                w-14 h-14
                rounded-xl
                bg-blue-50
                flex items-center justify-center
                text-2xl md:text-3xl
                ">
                  📄
                </div>

                <div>
                  <p className="text-slate-500 text-sm">
                    Documentos hoy
                  </p>

                  <h3 className="text-3xl font-bold text-blue-600">
                    {historial.length}
                  </h3>
                </div>
              </div>

              <div className="
              bg-white
              border
              border-slate-200
              rounded-2xl
              p-4
              flex
              items-center
              gap-4
              ">
                <div className="
                w-14 h-14
                rounded-xl
                bg-green-50
                flex items-center justify-center
                text-2xl md:text-3xl
                ">
                  👥
                </div>

                <div>
                  <p className="text-slate-500 text-sm">
                    Asociados atendidos
                  </p>

                  <h3 className="text-3xl font-bold text-green-600">
                    {datosAsociado ? 1 : 0}
                  </h3>
                </div>
              </div>

              <div className="
              bg-white
              border
              border-slate-200
              rounded-2xl
              p-4
              flex
              items-center
              gap-4
              ">
                <div className="
                w-14 h-14
                rounded-xl
                bg-purple-50
                flex items-center justify-center
                text-2xl md:text-3xl
                ">
                  📑
                </div>

                <div>
                  <p className="text-slate-500 text-sm">
                    PDFs generados
                  </p>

                  <h3 className="text-3xl font-bold text-purple-600">
                    {historial.length}
                  </h3>
                </div>
                
              </div>
              

            </div>

            <div className="
              grid
              grid-cols-1
              xl:grid-cols-12
              gap-6
              ">

            </div>

          {/* BUSQUEDA */}

         <div className="
  grid
  grid-cols-1
  xl:grid-cols-12
  gap-6
  mt-6
  ">

    {/* IZQUIERDA */}

  <div className="
    xl:col-span-4
    space-y-6
    ">
       <div className="
          flex
          flex-row
          gap-2
          items-end
          ">
            <div className="flex-1">
              <Input
                label="Código Asociado"
                value={codigoAsociado}
                onChange={(e)=>
                  setCodigoAsociado(e.target.value)
                }
              />
            </div>

            <Button
              onClick={buscarAsociado}
              className="
                h-[60px]
                px-8
              "
            >
              🔎 Buscar
            </Button>
          </div>

    {datosAsociado && (

      <div className="
      bg-green-50
      border
      border-green-200
      rounded-2xl
      p-6
      ">

        <h2 className="
        font-bold
        text-green-700
        mb-4
        ">
          ✅ Asociado Encontrado
        </h2>

        <p>
          <strong>👤 Nombre </strong><br />
          {datosAsociado.nombre_completo}
        </p>

        <p className="mt-3">
          <strong>📄 DPI</strong><br />
          {datosAsociado.numero_documento}
        </p>

        <p className="mt-3">
          <strong>📍 Extendido:</strong><br />
          {datosAsociado.extendido_en}
        </p>

      </div>

    )}

    {modoManual && (

      <div className="
      bg-yellow-50
      border
      border-yellow-300
      rounded-2xl
      p-6
      ">

        <h2 className="font-bold mb-4">
          Registro Manual
        </h2>

        <Input
          label="Nombre Completo"
          value={nombreManual}
          onChange={(e)=>
            setNombreManual(
              e.target.value
            )
          }
        />

        <Input
          label="DPI"
          value={dpiManual}
          onChange={(e)=>
            setDpiManual(
              e.target.value
            )
          }
        />

        <Input
          label="Extendido en"
          value={extendidoManual}
          onChange={(e)=>
            setExtendidoManual(
              e.target.value
            )
          }
        />

      </div>

    )}

    <div className="
    bg-white
    border
    rounded-2xl
    p-6
    ">

      <h2 className="
      text-lg
      font-bold
      text-blue-700
      mb-4
      ">
      📅 Fecha del Documento
      </h2>
      <Input
        type="date"
        value={fecha}
        onChange={(e)=>
          setFecha(
            e.target.value
          )
        }
      />

    </div>

  </div>

  {/* CENTRO */}

  <div className="
    xl:col-span-4
    ">

    <div className="
    bg-white
    border
    rounded-2xl
    p-6
    h-full
    ">

      <h2 className="
      font-bold
      text-blue-700
      mb-4
      ">
        👁 Vista Previa
      </h2>

      <div className="
          w-full
          h-[350px]
          md:h-[600px]
          rounded-xl
          ">

        {pdfGenerado ? (

          <iframe
            src={`http://localhost:4000/${pdfGenerado}`}
            className="w-full h-full"
          />

        ) : (

          <div className="
          h-full
          flex
          items-center
          justify-center
          text-slate-400
          ">
            Vista previa del documento
          </div>

        )}

      </div>

      <div className="
      grid
      grid-cols-1
      md:grid-cols-2
      gap-3
      mt-4
      ">

        <Button
          onClick={generarDocumento}
        >
          📄 Generar PDF
        </Button>

        {pdfGenerado && (

          <a
            href={`http://localhost:4000/${pdfGenerado}`}
            target="_blank"
            rel="noreferrer"
            className="
            bg-green-600
            text-white
            rounded-xl
            flex
            items-center
            justify-center
            font-semibold
            "
          >
            ⬇ Descargar
          </a>

        )}

          </div>

        </div>

      </div>
 {/* DERECHA  */}
      <div className=" xl:col-span-4">

          {/* HISTORIAL */}
           <div className="bg-white border rounded-2xl p-5 h-[700px] overflow-auto">

            <h2 className="text-2xl font-bold mb-3 text-blue-700">
              Historial de Documentos
            </h2>

            <div className="text-sm text-slate-500 mb-4">

              <div className="space-y-4">


                    {
                      historial.map((doc)=>(

                      <div
                      key={doc.id}
                      className="
                      bg-white
                      border
                      rounded-2xl
                      p-4
                      hover:shadow-md
                      transition
                      "
                      >

                      <div className="
                      flex
                      justify-between
                      items-center
                      gap-4
                      ">

                      <div>

                      <p className="
                      font-bold
                      text-slate-800
                      ">
                      📄 {doc.tipo_documento}
                      </p>

                      <p className="
                      text-sm
                      text-slate-500
                      ">
                      Usuario:
                      {doc.username || "Sistema"}
                      </p>

                      <p className="
                      text-sm
                      text-slate-500
                      ">
                      {new Date(doc.fecha_registro).toLocaleString(
                        "es-GT",
                        {
                          timeZone: "America/Guatemala"
                        }
                      )}
                      </p>

                      </div>

                      <a
                      href={`http://localhost:4000/${doc.ruta_pdf}`}
                      target="_blank"
                      rel="noreferrer"
                      className="
                      bg-green-600
                      hover:bg-green-700
                      text-white
                      px-4
                      py-2
                      rounded-xl
                      font-medium
                      "
                      >
                      Ver PDF
                      </a>

                      </div>

                      </div>

                      ))
                      }

                    <div className="
                      mt-4
                    bg-slate-50
                    rounded-xl
                    p-4
                    font-semibold
                    text-blue-600
                    ">
                    📊 Total de documentos:
                    {historial.length}
                    </div>

                      </div>

                  
              
            </div>

          </div>
 
      </div>
      
      </div> 



         
        </div>

      </div>

    </div>    

  );

};