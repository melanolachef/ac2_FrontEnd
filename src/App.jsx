import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, FolderOpen, Calendar, Users, X, AlertCircle, Loader, 
  Sparkles, Zap, TrendingUp, Building2, UserPlus, Link2, 
  Search, Filter, Edit, Trash2, Eye
} from 'lucide-react';

export default function ProjectManagementSystem() {
  // Estados para Projetos
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  
  // Estados para Funcionários
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  // Estados para Setores
  const [sectors, setSectors] = useState([]);
  const [selectedSector, setSelectedSector] = useState(null);
  
  // Estados de UI
  const [activeView, setActiveView] = useState('projects'); // projects, employees, sectors
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // project, employee, sector, link
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredCard, setHoveredCard] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // Form Data
  const [projectForm, setProjectForm] = useState({
    nome: '',
    descricao: '',
    dataInicio: '',
    dataFim: ''
  });
  
  const [employeeForm, setEmployeeForm] = useState({
    nome: '',
    email: '',
    cargo: '',
    idSetor: ''
  });
  
  const [sectorForm, setSectorForm] = useState({
    nome: '',
    descricao: ''
  });
  
  const [linkForm, setLinkForm] = useState({
    idProjeto: '',
    idFuncionario: ''
  });

  const API_URL = 'http://localhost:8080/api';

  useEffect(() => {
    fetchAllData();
    
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchProjects(),
        fetchEmployees(),
        fetchSectors()
      ]);
    } catch (err) {
      setError('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API_URL}/projetos`);
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (err) {
      console.error('Erro ao buscar projetos:', err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await fetch(`${API_URL}/funcionarios`);
      if (response.ok) {
        const data = await response.json();
        setEmployees(data);
      }
    } catch (err) {
      console.error('Erro ao buscar funcionários:', err);
    }
  };

  const fetchSectors = async () => {
    try {
      const response = await fetch(`${API_URL}/setores`);
      if (response.ok) {
        const data = await response.json();
        setSectors(data);
      }
    } catch (err) {
      console.error('Erro ao buscar setores:', err);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const response = await fetch(`${API_URL}/projetos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm)
      });
      
      if (response.ok) {
        await fetchProjects();
        setShowModal(false);
        resetForms();
        setError(null);
      } else {
        setError('Erro ao criar projeto');
      }
    } catch (err) {
      setError('Erro ao criar projeto');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const response = await fetch(`${API_URL}/funcionarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeForm)
      });
      
      if (response.ok) {
        await fetchEmployees();
        setShowModal(false);
        resetForms();
        setError(null);
      } else {
        setError('Erro ao criar funcionário');
      }
    } catch (err) {
      setError('Erro ao criar funcionário');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSector = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const response = await fetch(`${API_URL}/setores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sectorForm)
      });
      
      if (response.ok) {
        await fetchSectors();
        setShowModal(false);
        resetForms();
        setError(null);
      } else {
        setError('Erro ao criar setor');
      }
    } catch (err) {
      setError('Erro ao criar setor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLinkEmployee = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const response = await fetch(
        `${API_URL}/projetos/${linkForm.idProjeto}/vincular/${linkForm.idFuncionario}`,
        { method: 'POST' }
      );
      
      if (response.ok) {
        await fetchProjects();
        setShowModal(false);
        resetForms();
        setError(null);
      } else {
        setError('Erro ao vincular funcionário');
      }
    } catch (err) {
      setError('Erro ao vincular funcionário');
    } finally {
      setSubmitting(false);
    }
  };

  const viewProjectDetails = async (projectId) => {
    try {
      const response = await fetch(`${API_URL}/projetos/${projectId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedProject(data);
        setModalType('viewProject');
        setShowModal(true);
      }
    } catch (err) {
      setError('Erro ao carregar detalhes do projeto');
    }
  };

  const viewEmployeeProjects = async (employeeId) => {
    try {
      const response = await fetch(`${API_URL}/funcionarios/${employeeId}/projetos`);
      if (response.ok) {
        const data = await response.json();
        setSelectedEmployee({ ...employees.find(e => e.id === employeeId), projetos: data });
        setModalType('viewEmployee');
        setShowModal(true);
      }
    } catch (err) {
      setError('Erro ao carregar projetos do funcionário');
    }
  };

  const viewSectorDetails = async (sectorId) => {
    try {
      const response = await fetch(`${API_URL}/setores/${sectorId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedSector(data);
        setModalType('viewSector');
        setShowModal(true);
      }
    } catch (err) {
      setError('Erro ao carregar detalhes do setor');
    }
  };

  const resetForms = () => {
    setProjectForm({ nome: '', descricao: '', dataInicio: '', dataFim: '' });
    setEmployeeForm({ nome: '', email: '', cargo: '', idSetor: '' });
    setSectorForm({ nome: '', descricao: '' });
    setLinkForm({ idProjeto: '', idFuncionario: '' });
  };

  const openModal = (type) => {
    setModalType(type);
    setShowModal(true);
    setError(null);
  };

  const filteredProjects = projects.filter(p => 
    p.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEmployees = employees.filter(e => 
    e.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredSectors = sectors.filter(s => 
    s.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && projects.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#092561] via-[#0a2d75] to-black flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }}>
            <Loader className="text-cyan-400 mx-auto mb-4" size={64} />
          </motion.div>
          <p className="text-white text-xl font-bold">CARREGANDO SISTEMA...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#092561] via-[#0a2d75] to-black relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute w-96 h-96 bg-cyan-500 rounded-full blur-3xl opacity-10"
          animate={{ x: [0, 100, 0], y: [0, -100, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 10, repeat: Infinity }}
          style={{ top: '10%', left: '10%' }}
        />
        <motion.div
          className="absolute w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-10"
          animate={{ x: [0, -100, 0], y: [0, 100, 0], scale: [1, 1.3, 1] }}
          transition={{ duration: 12, repeat: Infinity }}
          style={{ bottom: '10%', right: '10%' }}
        />
      </div>

      {/* Mouse Follower */}
      <motion.div
        className="fixed w-8 h-8 bg-cyan-400 rounded-full pointer-events-none z-50 mix-blend-screen blur-xl"
        animate={{ x: mousePosition.x - 16, y: mousePosition.y - 16 }}
        transition={{ type: "spring", damping: 30, stiffness: 200 }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                <Sparkles className="text-cyan-400" size={40} />
              </motion.div>
              <div>
                <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600">
                  SISTEMA DE PROJETOS
                </h1>
                <p className="text-[#A5A8AD] text-lg mt-2">Controle Total de Projetos, Funcionários e Setores</p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-4 mb-6">
            {[
              { id: 'projects', label: 'Projetos', icon: FolderOpen },
              { id: 'employees', label: 'Funcionários', icon: Users },
              { id: 'sectors', label: 'Setores', icon: Building2 }
            ].map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setActiveView(tab.id); setSearchTerm(''); }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                  activeView === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-lg'
                    : 'bg-black bg-opacity-30 text-[#A5A8AD] hover:bg-opacity-50'
                }`}
              >
                <tab.icon size={20} />
                {tab.label}
              </motion.button>
            ))}
          </div>

          {/* Search and Actions */}
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#A5A8AD]" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Buscar ${activeView === 'projects' ? 'projetos' : activeView === 'employees' ? 'funcionários' : 'setores'}...`}
                className="w-full pl-12 pr-4 py-3 bg-black bg-opacity-30 border border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-[#A5A8AD] focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500 outline-none"
              />
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => openModal(activeView === 'projects' ? 'project' : activeView === 'employees' ? 'employee' : 'sector')}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl blur-lg opacity-75 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-3 rounded-xl font-bold">
                <Plus size={20} />
                NOVO
              </div>
            </motion.button>

            {activeView === 'projects' && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openModal('link')}
                className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl font-bold"
              >
                <Link2 size={20} />
                VINCULAR
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, x: -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="mb-6 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-4 flex items-center gap-3"
            >
              <AlertCircle className="text-white" size={24} />
              <div>
                <p className="text-white font-bold">ERRO</p>
                <p className="text-white text-sm">{error}</p>
              </div>
              <button onClick={() => setError(null)} className="ml-auto text-white hover:text-gray-200">
                <X size={20} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          {[
            { icon: FolderOpen, label: 'Total de Projetos', value: projects.length, color: 'from-cyan-500 to-blue-600' },
            { icon: Users, label: 'Funcionários', value: employees.length, color: 'from-green-500 to-emerald-600' },
            { icon: Building2, label: 'Setores', value: sectors.length, color: 'from-purple-500 to-pink-600' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1, type: "spring" }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="relative group cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity`} />
              <div className="relative bg-black bg-opacity-40 backdrop-blur-xl rounded-2xl p-6 border border-white border-opacity-10">
                <div className="flex items-center justify-between">
                  <div className={`bg-gradient-to-br ${stat.color} p-4 rounded-xl`}>
                    <stat.icon className="text-white" size={28} />
                  </div>
                  <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                    {stat.value}
                  </div>
                </div>
                <p className="text-[#A5A8AD] font-semibold mt-3">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Content Grid - Projects */}
        {activeView === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -10 }}
                  onHoverStart={() => setHoveredCard(index)}
                  onHoverEnd={() => setHoveredCard(null)}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-3xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity" />
                  <div className="relative bg-gradient-to-br from-black via-[#092561] to-black rounded-3xl p-6 border border-cyan-500 border-opacity-30">
                    <div className="flex items-start justify-between mb-4">
                      <div className="bg-gradient-to-br from-cyan-500 to-purple-600 p-3 rounded-2xl">
                        <FolderOpen className="text-white" size={24} />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.2 }}
                        onClick={() => viewProjectDetails(project.id)}
                        className="bg-white bg-opacity-10 p-2 rounded-lg hover:bg-opacity-20"
                      >
                        <Eye className="text-cyan-400" size={18} />
                      </motion.button>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{project.nome}</h3>
                    <p className="text-[#A5A8AD] text-sm mb-4 line-clamp-2">{project.descricao}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1 text-cyan-400">
                        <Calendar size={16} />
                        <span>{project.dataInicio ? new Date(project.dataInicio).toLocaleDateString('pt-BR') : 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-1 text-purple-400">
                        <Users size={16} />
                        <span>{project.funcionarios?.length || 0}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Content Grid - Employees */}
        {activeView === 'employees' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredEmployees.map((employee, index) => (
                <motion.div
                  key={employee.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -10 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity" />
                  <div className="relative bg-gradient-to-br from-black via-[#092561] to-black rounded-3xl p-6 border border-green-500 border-opacity-30">
                    <div className="flex items-start justify-between mb-4">
                      <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-3 rounded-2xl">
                        <Users className="text-white" size={24} />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.2 }}
                        onClick={() => viewEmployeeProjects(employee.id)}
                        className="bg-white bg-opacity-10 p-2 rounded-lg hover:bg-opacity-20"
                      >
                        <Eye className="text-green-400" size={18} />
                      </motion.button>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{employee.nome}</h3>
                    <p className="text-[#A5A8AD] text-sm mb-2">{employee.cargo}</p>
                    <p className="text-cyan-400 text-sm">{employee.email}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Content Grid - Sectors */}
        {activeView === 'sectors' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredSectors.map((sector, index) => (
                <motion.div
                  key={sector.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -10 }}
                  className="relative group cursor-pointer"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-600 rounded-3xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity" />
                  <div className="relative bg-gradient-to-br from-black via-[#092561] to-black rounded-3xl p-6 border border-purple-500 border-opacity-30">
                    <div className="flex items-start justify-between mb-4">
                      <div className="bg-gradient-to-br from-purple-500 to-pink-600 p-3 rounded-2xl">
                        <Building2 className="text-white" size={24} />
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.2 }}
                        onClick={() => viewSectorDetails(sector.id)}
                        className="bg-white bg-opacity-10 p-2 rounded-lg hover:bg-opacity-20"
                      >
                        <Eye className="text-purple-400" size={18} />
                      </motion.button>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{sector.nome}</h3>
                    <p className="text-[#A5A8AD] text-sm">{sector.descricao}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Modals */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-90 backdrop-blur-xl flex items-center justify-center p-4 z-50"
              onClick={() => !submitting && setShowModal(false)}
            >
              <motion.div
                initial={{ scale: 0, rotateX: -180 }}
                animate={{ scale: 1, rotateX: 0 }}
                exit={{ scale: 0, rotateX: 180 }}
                transition={{ type: "spring", duration: 0.8 }}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-gradient-to-br from-[#092561] via-black to-[#092561] rounded-3xl p-8 max-w-2xl w-full shadow-2xl border border-cyan-500 border-opacity-30 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-600">
                    {modalType === 'project' && 'NOVO PROJETO'}
                    {modalType === 'employee' && 'NOVO FUNCIONÁRIO'}
                    {modalType === 'sector' && 'NOVO SETOR'}
                    {modalType === 'link' && 'VINCULAR FUNCIONÁRIO'}
                    {modalType === 'viewProject' && 'DETALHES DO PROJETO'}
                    {modalType === 'viewEmployee' && 'PROJETOS DO FUNCIONÁRIO'}
                    {modalType === 'viewSector' && 'DETALHES DO SETOR'}
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.2, rotate: 90 }}
                    onClick={() => { setShowModal(false); resetForms(); }}
                    className="text-[#A5A8AD] hover:text-cyan-400"
                  >
                    <X size={28} />
                  </motion.button>
                </div>

                {/* Project Form */}
                {modalType === 'project' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Nome do Projeto"
                      value={projectForm.nome}
                      onChange={(e) => setProjectForm({...projectForm, nome: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none"
                    />
                    <textarea
                      placeholder="Descrição"
                      value={projectForm.descricao}
                      onChange={(e) => setProjectForm({...projectForm, descricao: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none resize-none"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="date"
                        value={projectForm.dataInicio}
                        onChange={(e) => setProjectForm({...projectForm, dataInicio: e.target.value})}
                        className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white focus:border-cyan-500 outline-none"
                      />
                      <input
                        type="date"
                        value={projectForm.dataFim}
                        onChange={(e) => setProjectForm({...projectForm, dataFim: e.target.value})}
                        className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white focus:border-cyan-500 outline-none"
                      />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleAddProject}
                      disabled={submitting || !projectForm.nome}
                      className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {submitting ? <><Loader className="animate-spin" size={20} /> CRIANDO...</> : <><Plus size={20} /> CRIAR PROJETO</>}
                    </motion.button>
                  </div>
                )}

                {/* Employee Form */}
                {modalType === 'employee' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Nome Completo"
                      value={employeeForm.nome}
                      onChange={(e) => setEmployeeForm({...employeeForm, nome: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={employeeForm.email}
                      onChange={(e) => setEmployeeForm({...employeeForm, email: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Cargo"
                      value={employeeForm.cargo}
                      onChange={(e) => setEmployeeForm({...employeeForm, cargo: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none"
                    />
                    <select
                      value={employeeForm.idSetor}
                      onChange={(e) => setEmployeeForm({...employeeForm, idSetor: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="">Selecione o Setor</option>
                      {sectors.map(s => <option key={s.id} value={s.id}>{s.nome}</option>)}
                    </select>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleAddEmployee}
                      disabled={submitting || !employeeForm.nome || !employeeForm.email}
                      className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {submitting ? <><Loader className="animate-spin" size={20} /> CRIANDO...</> : <><UserPlus size={20} /> CRIAR FUNCIONÁRIO</>}
                    </motion.button>
                  </div>
                )}

                {/* Sector Form */}
                {modalType === 'sector' && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Nome do Setor"
                      value={sectorForm.nome}
                      onChange={(e) => setSectorForm({...sectorForm, nome: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none"
                    />
                    <textarea
                      placeholder="Descrição"
                      value={sectorForm.descricao}
                      onChange={(e) => setSectorForm({...sectorForm, descricao: e.target.value})}
                      rows={3}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white placeholder-gray-500 focus:border-cyan-500 outline-none resize-none"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleAddSector}
                      disabled={submitting || !sectorForm.nome}
                      className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {submitting ? <><Loader className="animate-spin" size={20} /> CRIANDO...</> : <><Building2 size={20} /> CRIAR SETOR</>}
                    </motion.button>
                  </div>
                )}

                {/* Link Employee Form */}
                {modalType === 'link' && (
                  <div className="space-y-4">
                    <select
                      value={linkForm.idProjeto}
                      onChange={(e) => setLinkForm({...linkForm, idProjeto: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="">Selecione o Projeto</option>
                      {projects.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                    </select>
                    <select
                      value={linkForm.idFuncionario}
                      onChange={(e) => setLinkForm({...linkForm, idFuncionario: e.target.value})}
                      className="w-full px-4 py-3 bg-black bg-opacity-50 border-2 border-cyan-500 border-opacity-30 rounded-xl text-white focus:border-cyan-500 outline-none"
                    >
                      <option value="">Selecione o Funcionário</option>
                      {employees.map(e => <option key={e.id} value={e.id}>{e.nome}</option>)}
                    </select>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleLinkEmployee}
                      disabled={submitting || !linkForm.idProjeto || !linkForm.idFuncionario}
                      className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {submitting ? <><Loader className="animate-spin" size={20} /> VINCULANDO...</> : <><Link2 size={20} /> VINCULAR</>}
                    </motion.button>
                  </div>
                )}

                {/* View Project Details */}
                {modalType === 'viewProject' && selectedProject && (
                  <div className="space-y-6">
                    <div className="bg-black bg-opacity-30 rounded-2xl p-6 border border-cyan-500 border-opacity-20">
                      <h3 className="text-2xl font-bold text-white mb-4">{selectedProject.nome}</h3>
                      <p className="text-[#A5A8AD] mb-4">{selectedProject.descricao}</p>
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-cyan-400 text-sm font-semibold">Data Início</p>
                          <p className="text-white">{selectedProject.dataInicio ? new Date(selectedProject.dataInicio).toLocaleDateString('pt-BR') : 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-purple-400 text-sm font-semibold">Data Fim</p>
                          <p className="text-white">{selectedProject.dataFim ? new Date(selectedProject.dataFim).toLocaleDateString('pt-BR') : 'N/A'}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
                        <Users size={20} />
                        Funcionários Vinculados
                      </h4>
                      {selectedProject.funcionarios && selectedProject.funcionarios.length > 0 ? (
                        <div className="space-y-2">
                          {selectedProject.funcionarios.map(func => (
                            <div key={func.id} className="bg-black bg-opacity-30 rounded-xl p-4 border border-cyan-500 border-opacity-20">
                              <p className="text-white font-semibold">{func.nome}</p>
                              <p className="text-[#A5A8AD] text-sm">{func.cargo}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#A5A8AD] text-center py-8">Nenhum funcionário vinculado</p>
                      )}
                    </div>
                  </div>
                )}

                {/* View Employee Projects */}
                {modalType === 'viewEmployee' && selectedEmployee && (
                  <div className="space-y-6">
                    <div className="bg-black bg-opacity-30 rounded-2xl p-6 border border-green-500 border-opacity-20">
                      <h3 className="text-2xl font-bold text-white mb-2">{selectedEmployee.nome}</h3>
                      <p className="text-green-400 mb-1">{selectedEmployee.cargo}</p>
                      <p className="text-[#A5A8AD]">{selectedEmployee.email}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
                        <FolderOpen size={20} />
                        Projetos Vinculados
                      </h4>
                      {selectedEmployee.projetos && selectedEmployee.projetos.length > 0 ? (
                        <div className="space-y-2">
                          {selectedEmployee.projetos.map(proj => (
                            <div key={proj.id} className="bg-black bg-opacity-30 rounded-xl p-4 border border-green-500 border-opacity-20">
                              <p className="text-white font-semibold">{proj.nome}</p>
                              <p className="text-[#A5A8AD] text-sm">{proj.descricao}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#A5A8AD] text-center py-8">Nenhum projeto vinculado</p>
                      )}
                    </div>
                  </div>
                )}

                {/* View Sector Details */}
                {modalType === 'viewSector' && selectedSector && (
                  <div className="space-y-6">
                    <div className="bg-black bg-opacity-30 rounded-2xl p-6 border border-purple-500 border-opacity-20">
                      <h3 className="text-2xl font-bold text-white mb-2">{selectedSector.nome}</h3>
                      <p className="text-[#A5A8AD]">{selectedSector.descricao}</p>
                    </div>
                    
                    <div>
                      <h4 className="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
                        <Users size={20} />
                        Funcionários do Setor
                      </h4>
                      {selectedSector.funcionarios && selectedSector.funcionarios.length > 0 ? (
                        <div className="space-y-2">
                          {selectedSector.funcionarios.map(func => (
                            <div key={func.id} className="bg-black bg-opacity-30 rounded-xl p-4 border border-purple-500 border-opacity-20">
                              <p className="text-white font-semibold">{func.nome}</p>
                              <p className="text-[#A5A8AD] text-sm">{func.cargo}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[#A5A8AD] text-center py-8">Nenhum funcionário cadastrado</p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}