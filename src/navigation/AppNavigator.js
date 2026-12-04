
import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { cores } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import CadastroUsuarioScreen from '../screens/CadastroUsuarioScreen';
import HomeAnunciosScreen from '../screens/HomeAnunciosScreen';
import DetalheAnuncioScreen from '../screens/DetalheAnuncioScreen';
import CriarEditarAnuncioScreen from '../screens/CriarEditarAnuncioScreen';
import MeusAnunciosScreen from '../screens/MeusAnunciosScreen';
import SolicitacoesScreen from '../screens/SolicitacoesScreen';
import ConversasScreen from '../screens/ConversasScreen';
import ChatScreen from '../screens/ChatScreen';
import PerfilScreen from '../screens/PerfilScreen';
import CategoriasScreen from '../screens/CategoriasScreen';
import VacinasScreen from '../screens/VacinasScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarActiveTintColor: cores.primaria,
                tabBarInactiveTintColor: cores.textoSecundario,
                tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
                tabBarStyle: {
                    minHeight: 60,
                    paddingTop: 4,
                    paddingBottom: 6,
                },
                headerTitleStyle: {
                    fontWeight: '800',
                    color: cores.texto,
                },
                headerStyle: {
                    backgroundColor: cores.superficie,
                },
                tabBarIcon: ({ color, size, focused }) => {
                    const icons = {
                        Explorar: ['paw', 'paw-outline'],
                        MeusAnuncios: ['megaphone', 'megaphone-outline'],
                        Vacinas: ['medkit', 'medkit-outline'],
                        Solicitacoes: ['document-text', 'document-text-outline'],
                        Conversas: ['chatbubbles', 'chatbubbles-outline'],
                        Perfil: ['person', 'person-outline'],
                    };

                    return (
                        <Ionicons
                            name={icons[route.name][focused ? 0 : 1]}
                            size={size}
                            color={color}
                        />
                    );
                },
            })}
        >
            <Tab.Screen
                name="Explorar"
                component={HomeAnunciosScreen}
                options={{
                    title: 'Adoções',
                    tabBarLabel: 'Adoções',
                    tabBarAccessibilityLabel: 'Adoções: animais disponíveis',
                }}
            />

            <Tab.Screen
                name="MeusAnuncios"
                component={MeusAnunciosScreen}
                options={{
                    title: 'Meus anúncios',
                    tabBarLabel: 'Anúncios',
                    tabBarAccessibilityLabel: 'Meus anúncios',
                }}
            />

            <Tab.Screen
                name="Vacinas"
                component={VacinasScreen}
                options={{
                    title: 'Vacinas',
                    tabBarLabel: 'Vacinas',
                    tabBarAccessibilityLabel: 'Vacinas: cadastrar e gerenciar',
                }}
            />

            <Tab.Screen
                name="Solicitacoes"
                component={SolicitacoesScreen}
                options={{
                    title: 'Solicitações de adoção',
                    tabBarLabel: 'Pedidos',
                    tabBarAccessibilityLabel: 'Solicitações de adoção',
                }}
            />

            <Tab.Screen
                name="Conversas"
                component={ConversasScreen}
                options={{
                    title: 'Conversas',
                    tabBarLabel: 'Conversas',
                }}
            />

            <Tab.Screen
                name="Perfil"
                component={PerfilScreen}
                options={{
                    title: 'Meu perfil',
                    tabBarLabel: 'Perfil',
                }}
            />
        </Tab.Navigator>
    );
}

export default function AppNavigator() {
    const { usuario, loadingAuth } = useAuth();

    if (loadingAuth) {
        return (
            <View
                style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <ActivityIndicator size="large" color={cores.primaria} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerTintColor: cores.primaria,
                    headerTitleStyle: {
                        fontWeight: '800',
                        color: cores.texto,
                    },
                    headerBackTitle: 'Voltar',
                    contentStyle: {
                        backgroundColor: cores.fundo,
                    },
                }}
            >
                {!usuario ? (
                    <>
                        <Stack.Screen
                            name="Login"
                            component={LoginScreen}
                            options={{ headerShown: false }}
                        />

                        <Stack.Screen
                            name="CadastroUsuario"
                            component={CadastroUsuarioScreen}
                            options={{ title: 'Criar conta' }}
                        />
                    </>
                ) : (
                    <>
                        <Stack.Screen
                            name="MainTabs"
                            component={MainTabs}
                            options={{ headerShown: false }}
                        />

                        <Stack.Screen
                            name="DetalheAnuncio"
                            component={DetalheAnuncioScreen}
                            options={{ title: 'Detalhes do animal' }}
                        />

                        <Stack.Screen
                            name="CriarEditarAnuncio"
                            component={CriarEditarAnuncioScreen}
                            options={({ route }) => ({
                                title: route.params?.anuncio
                                    ? 'Editar anúncio'
                                    : 'Novo anúncio',
                            })}
                        />

                        <Stack.Screen
                            name="Chat"
                            component={ChatScreen}
                            options={({ route }) => ({
                                title: route.params?.titulo || 'Chat',
                            })}
                        />

                        <Stack.Screen
                            name="Categorias"
                            component={CategoriasScreen}
                            options={{ title: 'Categorias de animais' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
