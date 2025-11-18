
import React, { useState, useMemo, useEffect } from 'react';
import { Client, Trailer, Rental, Indication } from './types';
import { ClientManager } from './components/ClientManager';
import { TrailerManager } from './components/TrailerManager';
import { RentalScheduler } from './components/RentalScheduler';
import { ContractPage } from './components/ContractPage';
import { ReportsPage } from './components/ReportsPage';
import { GovPage } from './components/GovPage';
import { Logo, Squares2X2Icon, ChartBarIcon, BuildingLibraryIcon } from './components/Icons';

interface ContractData {
  client: Client;
  trailer: Trailer;
  rentalDetails: {
    pickupDate: string;
    returnDate: string;
    value: number;
  };
  initialContractContent: string;
}

// Função segura para gerar IDs únicos
const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Dados mockados (apenas para primeira inicialização se não houver nada salvo)
const MOCK_CLIENTS: Client[] = [
    { 
      id: '1', 
      name: 'João da Silva', 
      phone: '11 98765-4321', 
      cpf: '123.456.789-00',
      cnh: '12345678901',
      address: {
        street: 'Rua das Flores',
        number: '123',
        neighborhood: 'Centro',
        city: 'São Paulo'
      }
    },
    { 
      id: '2', 
      name: 'Maria Oliveira', 
      phone: '21 91234-5678', 
      cpf: '987.654.321-00',
      cnh: '09876543210',
      address: {
        street: 'Avenida Brasil',
        number: '1000',
        neighborhood: 'Copacabana',
        city: 'Rio de Janeiro'
      }
    },
];

const MOCK_TRAILERS: Trailer[] = [
    { id: 't1', chassis: '9AB CDE FGH 123456', plate: 'ABC-1234', size: 'Pequena (1.5m x 1.1m)' },
    { id: 't2', chassis: '9ZY XWV UTS 654321', plate: 'XYZ-5678', size: 'Média (2.0m x 1.2m)' },
];

const MOCK_RENTALS: Rental[] = [
      {
        id: 'r1',
        client: MOCK_CLIENTS[0],
        trailer: MOCK_TRAILERS[0],
        rentalDetails: { pickupDate: '2023-10-01', returnDate: '2023-10-03', value: 150 },
        createdAt: '2023-10-01T10:00:00.000Z'
      },
      {
        id: 'r2',
        client: MOCK_CLIENTS[1],
        trailer: MOCK_TRAILERS[1],
        rentalDetails: { pickupDate: '2023-10-05', returnDate: '2023-10-10', value: 300 },
        createdAt: '2023-10-05T14:30:00.000Z'
      },
       {
        id: 'r3',
        client: MOCK_CLIENTS[0],
        trailer: MOCK_TRAILERS[1],
        rentalDetails: { pickupDate: '2023-11-12', returnDate: '2023-11-15', value: 200 },
        createdAt: '2023-11-12T09:00:00.000Z'
      },
      {
        id: 'r4',
        client: MOCK_CLIENTS[0],
        trailer: MOCK_TRAILERS[0],
        rentalDetails: { pickupDate: '2025-11-17', returnDate: '2025-11-19', value: 90 },
        createdAt: '2025-11-17T11:00:00.000Z'
      }
];

const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Função auxiliar para carregar do LocalStorage
const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(`prime_${key}`);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Erro ao carregar ${key} do armazenamento`, error);
    return fallback;
  }
};

const App: React.FC = () => {
  // Inicialização de estado carregando do LocalStorage ou usando Mock
  const [clients, setClients] = useState<Client[]>(() => loadFromStorage('clients', MOCK_CLIENTS));
  const [trailers, setTrailers] = useState<Trailer[]>(() => loadFromStorage('trailers', MOCK_TRAILERS));
  const [rentals, setRentals] = useState<Rental[]>(() => loadFromStorage('rentals', MOCK_RENTALS));
  const [indications, setIndications] = useState<Indication[]>(() => loadFromStorage('indications', []));
  
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedTrailerId, setSelectedTrailerId] = useState<string | null>(null);
  
  // Inicializa datas com o dia atual (segurança lógica)
  const [rentalDetails, setRentalDetails] = useState({
    pickupDate: getTodayString(),
    returnDate: getTodayString(),
    value: 0,
  });
  
  const [view, setView] = useState<'dashboard' | 'contract' | 'reports' | 'gov'>('dashboard');
  const [contractData, setContractData] = useState<ContractData | null>(null);

  // Efeitos para salvar dados automaticamente quando houver alterações
  useEffect(() => {
    localStorage.setItem('prime_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('prime_trailers', JSON.stringify(trailers));
  }, [trailers]);

  useEffect(() => {
    localStorage.setItem('prime_rentals', JSON.stringify(rentals));
  }, [rentals]);

  useEffect(() => {
    localStorage.setItem('prime_indications', JSON.stringify(indications));
  }, [indications]);

  const selectedClient = useMemo(() => clients.find(c => c.id === selectedClientId), [clients, selectedClientId]);
  const selectedTrailer = useMemo(() => trailers.find(t => t.id === selectedTrailerId), [trailers, selectedTrailerId]);

  const addClient = (client: Omit<Client, 'id'>) => {
    const newClient = { ...client, id: generateId() };
    setClients(prev => [...prev, newClient]);
  };

  const updateClient = (updatedClient: Client) => {
    setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
    if (selectedClientId === id) {
      setSelectedClientId(null);
    }
  };
  
  const addTrailer = (trailer: Omit<Trailer, 'id'>) => {
    const newTrailer = { ...trailer, id: generateId() };
    setTrailers(prev => [...prev, newTrailer]);
  };

  const deleteTrailer = (id: string) => {
    setTrailers(prev => prev.filter(t => t.id !== id));
    if (selectedTrailerId === id) {
        setSelectedTrailerId(null);
    }
  };
  
  const clearRentals = () => {
    setRentals([]);
  };

  const addIndication = (indication: Omit<Indication, 'id' | 'indicatedAt'>) => {
    const newIndication: Indication = {
        ...indication,
        id: generateId(),
        indicatedAt: new Date().toISOString()
    };
    setIndications(prev => [newIndication, ...prev]);
  };

  const deleteIndication = (id: string) => {
    setIndications(prev => prev.filter(i => i.id !== id));
  };
  
  const handleRentalDetailChange = (field: keyof typeof rentalDetails, value: string | number) => {
    setRentalDetails(prev => ({ ...prev, [field]: value }));
  };
  
  const handleShowContract = (data: ContractData) => {
    const newRental: Rental = {
        id: generateId(),
        client: data.client,
        trailer: data.trailer,
        rentalDetails: data.rentalDetails,
        createdAt: new Date().toISOString(),
    };
    setRentals(prev => [newRental, ...prev]);
    setContractData(data);
    setView('contract');
  };
  
  const handleReturnToDashboard = () => {
    setView('dashboard');
    setContractData(null);
  }

  const navs = [
    { name: 'Painel', view: 'dashboard', icon: Squares2X2Icon },
    { name: 'Relatórios', view: 'reports', icon: ChartBarIcon },
    { name: 'Gov', view: 'gov', icon: BuildingLibraryIcon },
  ]

  return (
    <div className="min-h-screen bg-prime-dark text-prime-light p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex items-center justify-center sm:justify-start">
          <Logo className="h-12 w-auto text-prime-red" />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white ml-4">
            Prime <span className="text-gray-400">Escapamentos & Carretinhas</span>
          </h1>
        </header>

        {view !== 'contract' && (
          <nav className="mb-6">
            <div className="border-b border-gray-700">
              <div className="flex space-x-4" aria-label="Tabs">
                {navs.map((nav) => (
                  <button
                    key={nav.name}
                    onClick={() => setView(nav.view as 'dashboard' | 'reports' | 'gov')}
                    className={`
                      ${view === nav.view ? 'border-prime-red text-prime-red' : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-500'}
                      group inline-flex items-center py-3 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                    `}
                  >
                    <nav.icon className={`-ml-0.5 mr-2 h-5 w-5 ${view === nav.view ? 'text-prime-red' : 'text-gray-500 group-hover:text-gray-400'}`} />
                    <span>{nav.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </nav>
        )}

        {view === 'dashboard' && (
          <main className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div className="lg:col-span-2 xl:col-span-3 grid grid-cols-1 xl:grid-cols-2 gap-8">
              <ClientManager 
                clients={clients}
                selectedClientId={selectedClientId}
                onSelectClient={setSelectedClientId}
                onAddClient={addClient}
                onUpdateClient={updateClient}
                onDeleteClient={deleteClient}
              />
              <TrailerManager
                trailers={trailers}
                selectedTrailerId={selectedTrailerId}
                onSelectTrailer={setSelectedTrailerId}
                onAddTrailer={addTrailer}
                onDeleteTrailer={deleteTrailer}
              />
            </div>
            <div className="lg:col-span-1 xl:col-span-1">
              <RentalScheduler 
                selectedClient={selectedClient}
                selectedTrailer={selectedTrailer}
                rentalDetails={rentalDetails}
                onDetailChange={handleRentalDetailChange}
                onGenerateContract={handleShowContract}
              />
            </div>
          </main>
        )}
        
        {view === 'reports' && (
          <ReportsPage 
            rentals={rentals} 
            trailers={trailers} 
            onDeleteClient={deleteClient} 
            onClearRentals={clearRentals}
          />
        )}

        {view === 'gov' && (
          <GovPage 
            clients={clients} 
            trailers={trailers} 
            indications={indications}
            onAddIndication={addIndication}
            onDeleteIndication={deleteIndication}
          />
        )}

        {view === 'contract' && contractData && (
          <ContractPage
            client={contractData.client}
            trailer={contractData.trailer}
            rentalDetails={contractData.rentalDetails}
            initialContractContent={contractData.initialContractContent}
            onBack={handleReturnToDashboard}
          />
        )}
      </div>
    </div>
  );
};

export default App;
