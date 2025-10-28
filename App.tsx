import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { Visualizer } from './components/Visualizer';
import { Configurator } from './components/Configurator';
import { Summary } from './components/Summary';
import { Modal } from './components/Modal';
import { AdminPanel } from './components/AdminPanel';
import { supabase } from './supabaseClient';
import type { Configuration, OptionCategory, Option } from './types';

const BASE_PRICE = 35000;

const App: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [categories, setCategories] = useState<OptionCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [configuration, setConfiguration] = useState<Configuration>({});

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*, options (*)')
        .order('created_at', { ascending: true })
        .order('created_at', { foreignTable: 'options', ascending: true });

      if (error) throw error;

      // Supabase renvoie les sous-tables avec un nom pluriel
      const formattedData = data.map(category => ({
          ...category,
          options: category.options || [],
      }));

      setCategories(formattedData);
      
      // Initialize configuration after fetching data
      const initialConfig: Configuration = {};
      formattedData.forEach(category => {
        const activeOptions = category.options.filter(o => o.isActive !== false);
        if (activeOptions.length > 0) {
          initialConfig[category.id] = activeOptions[0].id;
        }
      });
      setConfiguration(initialConfig);

    } catch (err: any) {
      console.error("Error fetching data:", err);
      setError("Impossible de charger les données de configuration. Vérifiez la console pour plus de détails.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOptionChange = useCallback((categoryId: string, optionId: string) => {
    setConfiguration(prevConfig => ({
      ...prevConfig,
      [categoryId]: optionId,
    }));
  }, []);
  
  const getSelectedOption = useCallback((categoryId: string, optionId: string): Option | undefined => {
    const category = categories.find(c => c.id === categoryId);
    return category?.options.find(o => o.id === optionId);
  }, [categories]);

  const totalPrice = useMemo(() => {
    let total = BASE_PRICE;
    for (const categoryId in configuration) {
      const optionId = configuration[categoryId];
      const option = getSelectedOption(categoryId, optionId);
      if (option) {
        total += option.price;
      }
    }
    return total;
  }, [configuration, getSelectedOption]);
  
  const selectedOptionsSummary = useMemo(() => {
    const summary: { category: string; option: string; price: number }[] = [];
    categories.forEach(category => {
      const activeOptions = category.options.filter(o => o.isActive !== false);
      if (activeOptions.length > 0) {
        const selectedOptionId = configuration[category.id];
        const selectedOption = getSelectedOption(category.id, selectedOptionId);
        if (selectedOption) {
            summary.push({
                category: category.name,
                option: selectedOption.name,
                price: selectedOption.price
            });
        }
      }
    });
    return summary;
  }, [configuration, categories, getSelectedOption]);

  const handleSubmit = (formData: { name: string; email: string; phone: string }) => {
    console.log("--- DEMANDE DE DEVIS ---");
    console.log("Client:", formData);
    console.log("Configuration:", JSON.stringify(configuration, null, 2));
    console.log("Détails des options:", selectedOptionsSummary);
    console.log("Prix de base:", BASE_PRICE);
    console.log("Prix Total:", totalPrice);
    setIsModalOpen(false);
    alert("Merci! Votre demande de devis a été soumise avec succès. Nous vous contacterons bientôt.");
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Chargement du configurateur...</div>;
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-400">{error}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col text-gray-100 font-sans">
      <Header onAdminClick={() => setIsAdminOpen(true)} />
      <main className="flex-grow flex flex-col md:flex-row">
        <div className="w-full md:w-3/5 lg:w-2/3 h-64 md:h-auto sticky top-0 md:top-16">
           <Visualizer configuration={configuration} categories={categories} />
        </div>
        <div className="w-full md:w-2/5 lg:w-1/3 flex flex-col">
          <Configurator 
            categories={categories} 
            configuration={configuration} 
            onOptionChange={handleOptionChange} 
          />
        </div>
      </main>
      <Summary 
        totalPrice={totalPrice} 
        onRequestQuote={() => setIsModalOpen(true)} 
      />
      {isModalOpen && (
        <Modal 
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          summary={selectedOptionsSummary}
          basePrice={BASE_PRICE}
          totalPrice={totalPrice}
        />
      )}
      {isAdminOpen && (
        <AdminPanel
          categories={categories}
          onClose={() => setIsAdminOpen(false)}
          onDataChange={fetchCategories} // Pass the refetch function
        />
      )}
    </div>
  );
};

export default App;