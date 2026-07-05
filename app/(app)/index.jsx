import { StyleSheet, View, Text, SafeAreaView, Dimensions} from "react-native";
import { Link } from "expo-router";


const Home = () => {


    useEffect(() => {
            const checkExistence = async () => {
                try{
                    let falseAccess = false;
                    const userAccessToken = await SecureStore.getItemAsync("user_access_token");
                    if(userAccessToken){
                        const res = await fetch("http://192.168.100.10:5432/user/validateToken", {
                            headers: {
                                'Authorization': `Bearer ${userAccessToken}`
                            }
                        });
                        if(!res.ok){
                            falseAccess = true;
                        } else {
                            const user = await res.json();
                            await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                            await SecureStore.setItemAsync("user_access_token", user.accessToken);
                            router.replace("/(app)/");
                        }
    
                    } else {
                        falseAccess = true;
                    }
    
                    if(falseAccess){
                        const userRefreshToken = await SecureStore.getItemAsync("user_refresh_token");
                        if(userRefreshToken){
                            const res = await fetch("http://192.168.100.10:5432/user/validateToken", {
                                headers: {
                                    'Authorization': `Bearer ${userRefreshToken}`
                                }
                            });
                            if(!res.ok){
                                router.replace("/(auth)/Login");
                            } else {
                                const user = await res.json();
                                await SecureStore.setItemAsync("user_refresh_token", user.refreshToken);
                                await SecureStore.setItemAsync("user_access_token", user.accessToken);
                                router.replace("/(app)/");
                            }
                        } else {
                            router.replace("/(auth)/Login");
                        }
                    }
                } catch(e) {
                    router.replace("/(auth)/Login");
                }    
                
            }
    
            checkExistence();
            
        }, []);

    

    return(
        <SafeAreaView style={styles.container}>
            <Text style={styles.text}>Heloooo</Text>
        </SafeAreaView>
    );
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;


const styles = StyleSheet.create({
  
});


export default Home