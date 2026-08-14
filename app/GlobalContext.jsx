import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const initTheme = async () => {
      try {
        const t = await AsyncStorage.getItem("theme");
        if (t) {
          setTheme(t);
        } else {
          await AsyncStorage.setItem("theme", "light");
        }
      } catch (e) {
        console.log(e);
      }
    };
    initTheme();
  }, []);

  console.log(theme);

  return (
    <GlobalContext.Provider value={{ theme, setTheme }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};