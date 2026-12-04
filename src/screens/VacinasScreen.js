
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import vacinaService from '../services/VacinaService';
import { extrairMensagemErro } from '../services/api';
import Campo from '../components/Campo';
import Botao from '../components/Botao';
import EstadoVazio from '../components/EstadoVazio';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, sombra, LARGURA_MAXIMA } from '../theme';

export default function VacinasScreen() {
    const { mostrar } = useToast();

    const [vacinas, setVacinas] = useState([]);
    const [nome, setNome] = useState('');
    const [erroNome, setErroNome] = useState('');
    const [editandoId, setEditandoId] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const carregarVacinas = useCallback(async () => {

        try {
            const { data } = await vacinaService.listar();
            setVacinas(data.content || data || []);
        } catch (error) {
            Alert.alert(
                'Não foi possível carregar as vacinas',
                extrairMensagemErro(error)
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    // A aba permanece montada: recarrega sempre que ela recebe foco
    useFocusEffect(
        useCallback(() => {
            carregarVacinas();
        }, [carregarVacinas])
    );

    function iniciarEdicao(vacina) {
        setEditandoId(vacina.id);
        setNome(vacina.nome);
        setErroNome('');
    }

    function cancelarEdicao() {
        setEditandoId(null);
        setNome('');
        setErroNome('');
    }

    async function handleSalvar() {
        if (!nome.trim()) {
            setErroNome('Informe o nome da vacina.');
            return;
        }

        setErroNome('');
        setSalvando(true);

        try {
            const dados = { nome: nome.trim() };

            if (editandoId) {
                await vacinaService.atualizar(editandoId, dados);
                mostrar(`Vacina "${dados.nome}" atualizada.`);
            } else {
                await vacinaService.criar(dados);
                mostrar(`Vacina "${dados.nome}" cadastrada.`);
            }

            cancelarEdicao();
            await carregarVacinas();
        } catch (error) {
            Alert.alert(
                'Não foi possível salvar a vacina',
                extrairMensagemErro(error)
            );
        } finally {
            setSalvando(false);
        }
    }

    function confirmarExclusao(vacina) {
        Alert.alert(
            'Excluir vacina?',
            `A vacina "${vacina.nome}" será removida. Se estiver vinculada a algum animal, a exclusão poderá ser recusada.`,
            [
                { text: 'Manter', style: 'cancel' },
                {
                    text: 'Excluir',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await vacinaService.excluir(vacina.id);

                            if (editandoId === vacina.id) {
                                cancelarEdicao();
                            }

                            mostrar('Vacina excluída.');
                            await carregarVacinas();
                        } catch (error) {
                            Alert.alert(
                                'Não foi possível excluir a vacina',
                                extrairMensagemErro(error)
                            );
                        }
                    },
                },
            ]
        );
    }

    const cabecalho = (
        <View>
            <View style={styles.explica}>
                <Ionicons
                    name="information-circle"
                    size={22}
                    color={cores.info}
                />

                <Text style={[fonte.corpo, { flex: 1 }]}>
                    <Text style={{ fontWeight: '700' }}>
                        O que é uma vacina?{' '}
                    </Text>
                    É um imunizante utilizado para proteger os animais contra doenças,
                    como a Antirrábica, V8 e V10. Cadastre as vacinas para gerenciá-las
                    no aplicativo.
                </Text>
            </View>

            <View style={styles.formCard}>
                <Text style={styles.formTitulo} accessibilityRole="header">
                    {editandoId ? 'Editar vacina' : 'Nova vacina'}
                </Text>

                <Campo
                    label="Nome da vacina"
                    obrigatorio
                    placeholder="Ex.: Antirrábica, V8, V10"
                    value={nome}
                    onChangeText={(t) => {
                        setNome(t);
                        if (erroNome) setErroNome('');
                    }}
                    erro={erroNome}
                    returnKeyType="done"
                    onSubmitEditing={handleSalvar}
                />

                <Botao
                    titulo={editandoId ? 'Salvar alterações' : 'Criar vacina'}
                    icone={editandoId ? 'checkmark' : 'add'}
                    onPress={handleSalvar}
                    carregando={salvando}
                />

                {editandoId ? (
                    <Botao
                        titulo="Cancelar edição"
                        variante="texto"
                        onPress={cancelarEdicao}
                        style={{ marginTop: 6 }}
                    />
                ) : null}
            </View>

            <Text style={styles.listaTitulo} accessibilityRole="header">
                Vacinas cadastradas ({vacinas.length})
            </Text>
        </View>
    );

    return (
        <View style={styles.container}>
            {carregando ? (
                <View style={styles.centro}>
                    <ActivityIndicator size="large" color={cores.primaria} />
                </View>
            ) : (
                <FlatList
                    data={vacinas}
                    keyExtractor={(item) => String(item.id)}
                    ListHeaderComponent={cabecalho}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.lista}
                    renderItem={({ item }) => (
                        <View
                            style={[
                                styles.itemCard,
                                editandoId === item.id && styles.itemEditando,
                            ]}
                        >
                            <View style={styles.itemInfo}>
                                <Ionicons
                                    name="medkit-outline"
                                    size={20}
                                    color={cores.primaria}
                                />

                                <Text style={styles.itemNome} numberOfLines={1}>
                                    {item.nome}
                                </Text>
                            </View>

                            <TouchableOpacity
                                style={styles.acaoBtn}
                                onPress={() => iniciarEdicao(item)}
                                accessibilityRole="button"
                                accessibilityLabel={`Editar vacina ${item.nome}`}
                            >
                                <Ionicons
                                    name="create-outline"
                                    size={18}
                                    color={cores.info}
                                />
                                <Text style={[styles.acaoTexto, { color: cores.info }]}>
                                    Editar
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.acaoBtn}
                                onPress={() => confirmarExclusao(item)}
                                accessibilityRole="button"
                                accessibilityLabel={`Excluir vacina ${item.nome}`}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={18}
                                    color={cores.erro}
                                />
                                <Text style={[styles.acaoTexto, { color: cores.erro }]}>
                                    Excluir
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                    ListEmptyComponent={
                        <EstadoVazio
                            icone="medkit-outline"
                            titulo="Nenhuma vacina cadastrada"
                            descricao="Crie a primeira vacina no campo acima."
                        />
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: cores.fundo,
    },
    centro: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    lista: {
        padding: 16,
        paddingBottom: 40,
        maxWidth: LARGURA_MAXIMA,
        alignSelf: 'center',
        width: '100%',
    },
    explica: {
        flexDirection: 'row',
        gap: 10,
        backgroundColor: cores.infoFundo,
        padding: 14,
        borderRadius: raio.md,
        marginBottom: 16,
    },
    formCard: {
        backgroundColor: cores.superficie,
        padding: 16,
        borderRadius: raio.lg,
        marginBottom: 20,
        ...sombra,
    },
    formTitulo: {
        ...fonte.subtitulo,
        marginBottom: 12,
    },
    listaTitulo: {
        ...fonte.secao,
        marginBottom: 10,
    },
    itemCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: cores.superficie,
        paddingLeft: 14,
        borderRadius: raio.md,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: 'transparent',
        ...sombra,
    },
    itemEditando: {
        borderColor: cores.primaria,
    },
    itemInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    itemNome: {
        fontSize: 16,
        fontWeight: '600',
        color: cores.texto,
        flexShrink: 1,
    },
    acaoBtn: {
        minHeight: 56,
        minWidth: 56,
        paddingHorizontal: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    acaoTexto: {
        fontSize: 12,
        fontWeight: '700',
        marginTop: 2,
    },
});
