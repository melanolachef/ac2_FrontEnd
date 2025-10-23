import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FolderOpen, Calendar, Users, X, Check, AlertCircle, Loader } from 'lucide-react';

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    team: '',
    status: 'Planejamento'
  });

  // URL da API - ajuste conforme necessário
  const API_URL = 'http://localhost:3000/api/projects';

  // Carregar projetos ao montar o componente
  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error('Erro ao carregar projetos');
      }
      
      const data = await response.json();
      setProjects(data);
    } catch (err) {
      setError(err.message);
      console.error('Erro ao buscar projetos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSubmitting(true);
      setError(null);

      const projectData = {
        ...formData,
        team: parseInt(formData.team)
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData)
      });

      if (!response.ok) {
        throw new Error('Erro ao criar projeto');
      }

      const newProject = await response.json();
      setProjects([...projects, newProject]);
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        startDate: '',
        team: '',
        status: 'Planejamento'
      });
    } catch (err) {
      setError(err.message);
      console.error('Erro ao criar projeto:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Em Andamento':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Planejamento':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Concluído':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin text-[#092561] mx-auto mb-4" size={48} />
          <p className="text-[#A5A8AD] text-lg">Carregando projetos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-[#092561] mb-2">Projetos</h1>
              <p className="text-[#A5A8AD]">Gerencie todos os seus projetos em um só lugar</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-[#092561] text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:bg-[#0a2d75] transition-colors"
            >
              <Plus size={20} />
              Novo Projeto
            </motion.button>
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3"
          >
            <AlertCircle className="text-red-600" size={20} />
            <div>
              <p className="text-red-800 font-semibold">Erro</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#A5A8AD] text-sm font-medium">Total de Projetos</p>
                <p className="text-3xl font-bold text-[#092561] mt-1">{projects.length}</p>
              </div>
              <div className="bg-[#092561] bg-opacity-10 p-3 rounded-lg">
                <FolderOpen className="text-[#092561]" size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#A5A8AD] text-sm font-medium">Em Andamento</p>
                <p className="text-3xl font-bold text-[#092561] mt-1">
                  {projects.filter(p => p.status === 'Em Andamento').length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Check className="text-green-600" size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#A5A8AD] text-sm font-medium">Membros da Equipe</p>
                <p className="text-3xl font-bold text-[#092561] mt-1">
                  {projects.reduce((acc, p) => acc + (p.team || 0), 0)}
                </p>
              </div>
              <div className="bg-[#A5A8AD] bg-opacity-20 p-3 rounded-lg">
                <Users className="text-[#092561]" size={24} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <FolderOpen className="text-[#A5A8AD] mx-auto mb-4" size={64} />
            <h3 className="text-xl font-semibold text-[#092561] mb-2">Nenhum projeto encontrado</h3>
            <p className="text-[#A5A8AD]">Comece criando seu primeiro projeto!</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {projects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="bg-white rounded-xl p-6 shadow-md border border-gray-200 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="bg-gradient-to-br from-[#092561] to-[#0a2d75] p-3 rounded-lg">
                      <FolderOpen className="text-white" size={24} />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(project.status)}`}>
                      {project.status}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[#092561] mb-2">{project.name}</h3>
                  <p className="text-[#A5A8AD] text-sm mb-4 line-clamp-2">{project.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-[#A5A8AD]">
                    <div className="flex items-center gap-1">
                      <Calendar size={16} />
                      <span>{project.startDate ? new Date(project.startDate).toLocaleDateString('pt-BR') : 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users size={16} />
                      <span>{project.team || 0} membros</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Modal */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => !submitting && setShowModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-[#092561]">Novo Projeto</h2>
                  <button
                    onClick={() => !submitting && setShowModal(false)}
                    disabled={submitting}
                    className="text-[#A5A8AD] hover:text-[#092561] transition-colors disabled:opacity-50"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-[#092561] mb-2">
                      Nome do Projeto
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={submitting}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092561] focus:border-transparent outline-none transition-all disabled:opacity-50"
                      placeholder="Ex: Sistema de Gestão"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#092561] mb-2">
                      Descrição
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      disabled={submitting}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092561] focus:border-transparent outline-none transition-all resize-none disabled:opacity-50"
                      placeholder="Descreva o projeto..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#092561] mb-2">
                        Data de Início
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleChange}
                        disabled={submitting}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092561] focus:border-transparent outline-none transition-all disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#092561] mb-2">
                        Tamanho da Equipe
                      </label>
                      <input
                        type="number"
                        name="team"
                        value={formData.team}
                        onChange={handleChange}
                        disabled={submitting}
                        min="1"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092561] focus:border-transparent outline-none transition-all disabled:opacity-50"
                        placeholder="Nº de membros"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#092561] mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      disabled={submitting}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#092561] focus:border-transparent outline-none transition-all disabled:opacity-50"
                    >
                      <option value="Planejamento">Planejamento</option>
                      <option value="Em Andamento">Em Andamento</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    disabled={submitting}
                    className="flex-1 px-6 py-3 border border-gray-300 text-[#092561] rounded-lg font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !formData.name || !formData.description}
                    className="flex-1 px-6 py-3 bg-[#092561] text-white rounded-lg font-semibold hover:bg-[#0a2d75] transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader className="animate-spin" size={20} />
                        Criando...
                      </>
                    ) : (
                      'Criar Projeto'
                    )}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}