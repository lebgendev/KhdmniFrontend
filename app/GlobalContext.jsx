import React, { createContext, useState, useContext, useEffect } from 'react';
import { createAsyncStorage } from "@react-native-async-storage/async-storage";

const GlobalContext = createContext();

export const GlobalProvider = ({ children }) => {
  const [theme, setTheme] = useState("light");

  useEffect( () => {
    const set = async () => {
        
        const t = await storage.getItem("userToken");
        if(t){
            setTheme(t);
        } else {
            await storage.setItem("theme", "light");
        }
    }
  }, [])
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