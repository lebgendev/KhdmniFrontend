import { StyleSheet, View, Text, SafeAreaView, Dimensions} from "react-native";
import { Link } from "expo-router";


const Home = () => {
    return(
      <>
        <SafeAreaView style={styles.container}>
            <Text style={styles.text}>Heloooo</Text>
        </SafeAreaView>
      </>
    );
}

const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;


const styles = StyleSheet.create({
  
});


export default Home