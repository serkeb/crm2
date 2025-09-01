// src/components/channels/Channels.jsx (VERSIÓN MEJORADA CON FORMULARIO)

import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import LoadingSpinner from '../ui/LoadingSpinner';

const Channels = () => {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- NUEVO ESTADO PARA MANEJAR EL MODAL ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelCredentials, setNewChannelCredentials] = useState('');

  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const { data, error: fetchError } = await supabase
          .from('channels')
          .select('id, is_connected, last_sync, config'); // Añadimos 'config' para mostrar el nombre

        if (fetchError) throw fetchError;
        setChannels(data);
      } catch (err) {
        setError('No se pudieron cargar los canales.');
        console.error("Error fetching channels:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchChannels();
  }, []);

  // --- NUEVA FUNCIÓN PARA MANEJAR EL ENVÍO DEL FORMULARIO ---
  const handleConnectChannel = (e) => {
    e.preventDefault();
    console.log('Conectando canal:', {
      name: newChannelName,
      credentials: newChannelCredentials,
    });
    // Lógica para llamar a la Edge Function de Supabase irá aquí en el siguiente paso
    alert('Conexión en progreso... (revisa la consola por ahora)');
    setIsModalOpen(false); // Cerramos el modal
    setNewChannelName(''); // Limpiamos el formulario
    setNewChannelCredentials('');
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="text-red-500 p-4">{error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Canales</h1>
        {/* --- NUEVO BOTÓN PARA ABRIR EL MODAL --- */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
        >
          Conectar Nuevo Canal
        </button>
      </div>

      {channels.length > 0 ? (
        <ul className="bg-white p-4 rounded shadow">
          {channels.map(channel => (
            <li key={channel.id} className="border-b py-2">
              {/* Mostramos el nombre guardado en la columna 'config' */}
              <p className="font-semibold">{channel.config?.name || `Canal ID: ${channel.id}`}</p>
              <p className={`text-sm ${channel.is_connected ? 'text-green-600' : 'text-red-600'}`}>
                {channel.is_connected ? 'Conectado' : 'Desconectado'}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p>Aún no has configurado ningún canal.</p>
      )}

      {/* --- NUEVO MODAL PARA EL FORMULARIO --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Conectar un Canal</h2>
            <form onSubmit={handleConnectChannel}>
              <div className="mb-4">
                <label htmlFor="channelName" className="block text-sm font-medium text-gray-700">Nombre del Canal</label>
                <input
                  type="text"
                  id="channelName"
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  placeholder="Ej: WhatsApp de Ventas"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  required
                />
              </div>
              <div className="mb-6">
                <label htmlFor="credentials" className="block text-sm font-medium text-gray-700">Token de la API</label>
                <textarea
                  id="credentials"
                  value={newChannelCredentials}
                  onChange={(e) => setNewChannelCredentials(e.target.value)}
                  placeholder="Pega aquí el token de acceso de tu API"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
                  rows="4"
                  required
                />
              </div>
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-200 text-gray-800 py-2 px-4 rounded-md hover:bg-gray-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700"
                >
                  Conectar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Channels;
