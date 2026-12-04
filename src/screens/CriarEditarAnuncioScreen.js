
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    ActivityIndicator,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import * as ImagePicker from 'expo-image-picker';
import { useHeaderHeight } from '@react-navigation/elements';
import api, { extrairMensagemErro } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { obterUrlFoto } from '../utils/fotoUrl';
import TelaComTeclado from '../components/TelaComTeclado';
import Campo from '../components/Campo';
import Opcoes from '../components/Opcoes';
import Botao from '../components/Botao';
import Secao from '../components/Secao';
import { useToast } from '../components/Toast';
import { cores, raio, fonte, rotulo } from '../theme';

const MAXIMO_FOTOS = 5;
const TAMANHO_MAXIMO = 5 * 1024 * 1024;

export default function CriarEditarAnuncioScreen({ route, navigation }) {
    const anuncioParam = route.params?.anuncio || null;
    const [anuncioEdicao, setAnuncioEdicao] = useState(anuncioParam);
    const { usuario } = useAuth();
    const headerHeight = useHeaderHeight();
    const { mostrar } = useToast();
    const [erros, setErros] = useState({});
    const [carregandoEdicao, setCarregandoEdicao] = useState(!!anuncioParam);

    const [categorias, setCategorias] = useState([]);
    const [categoriaId, setCategoriaId] = useState(
        anuncioEdicao?.animal?.categoria?.id || null
    );

    const [nomeAnimal, setNomeAnimal] = useState(anuncioEdicao?.animal?.nome || '');
    const [porte, setPorte] = useState(anuncioEdicao?.animal?.porte || 'MEDIO');
    const [sexo, setSexo] = useState(anuncioEdicao?.animal?.sexo || 'MACHO');
    const [idade, setIdade] = useState(
        anuncioEdicao?.animal?.idade != null ? String(anuncioEdicao.animal.idade) : '1'
    );
    const [peso, setPeso] = useState(
        anuncioEdicao?.animal?.peso != null ? String(anuncioEdicao.animal.peso) : '10'
    );
    const [raca, setRaca] = useState(anuncioEdicao?.animal?.raca || '');

    // A API permite registrar vacinas aplicadas com vacinaId, dataAplicacao e dataValidade.
    const [catalogoVacinas, setCatalogoVacinas] = useState([]);
    const [vacinasAnimal, setVacinasAnimal] = useState([]);
    const [novaVacinaId, setNovaVacinaId] = useState(null);
    const [novaDataAplicacao, setNovaDataAplicacao] = useState('');
    const [novaDataValidade, setNovaDataValidade] = useState('');
    const [vacinaEmEdicao, setVacinaEmEdicao] = useState(null);

    const [titulo, setTitulo] = useState(anuncioEdicao?.titulo || '');
    const [descricao, setDescricao] = useState(anuncioEdicao?.descricao || '');
    const [salvando, setSalvando] = useState(false);

    const [fotosSelecionadas, setFotosSelecionadas] = useState([]);
    const [fotosExistentes, setFotosExistentes] = useState([]);

    useEffect(() => {
        api.get('/categorias').then(({ data }) => {
            const lista = data.content || data || [];
            setCategorias(lista);

            if (!categoriaId && lista.length > 0) {
                setCategoriaId(lista[0].id);
            }
        }).catch(() => {});

        api.get('/vacinas').then(({ data }) => {
            setCatalogoVacinas(data.content || data || []);
        }).catch(() => {
            setCatalogoVacinas([]);
        });

        if (anuncioParam) {
            carregarAnuncioParaEdicao();
        }
    }, []);

    // Busca os dados atuais no backend para preencher todos os campos do formulario.
    async function carregarAnuncioParaEdicao() {
        try {
            const { data } = await api.get(`/anuncios/${anuncioParam.id}`);

            let animal = data.animal || anuncioParam.animal || null;
            const idAnimal = animal?.id ?? data.idAnimal ?? data.animalId;
            if (idAnimal && (!animal || animal.nome === undefined)) {
                const animalRes = await api.get(`/animais/${idAnimal}`);
                animal = animalRes.data;
            }

            const completo = { ...anuncioParam, ...data, animal };
            setAnuncioEdicao(completo);

            setTitulo(completo.titulo || '');
            setDescricao(completo.descricao || '');
            setNomeAnimal(animal?.nome || '');
            if (animal?.porte) setPorte(animal.porte);
            if (animal?.sexo) setSexo(animal.sexo);
            if (animal?.idade != null) setIdade(String(animal.idade));
            if (animal?.peso != null) setPeso(String(animal.peso));
            setRaca(animal?.raca || '');
            const catId = animal?.categoria?.id ?? animal?.categoriaId;
            if (catId) setCategoriaId(catId);

            if (animal?.id) {
                const [fotosRes, vacinasRes] = await Promise.all([
                    api.get(`/animais/${animal.id}/fotos`),
                    api.get(`/animais/${animal.id}/vacinas`),
                ]);
                setFotosExistentes(fotosRes.data || []);
                setVacinasAnimal(vacinasRes.data?.content || vacinasRes.data || []);
            }
        } catch (error) {
            Alert.alert('Erro ao carregar anúncio', extrairMensagemErro(error));
        } finally {
            setCarregandoEdicao(false);
        }
    }

    async function selecionarFotos() {
        const quantidadeAtual = fotosExistentes.length + fotosSelecionadas.length;
        const vagas = MAXIMO_FOTOS - quantidadeAtual;

        if (vagas <= 0) {
            Alert.alert('Limite atingido', 'Você pode adicionar no máximo 5 fotos.');
            return;
        }

        const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissao.granted) {
            Alert.alert(
                'Permissão necessária',
                'Permita o acesso à galeria para selecionar fotos.'
            );
            return;
        }

        const resultado = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsMultipleSelection: true,
            selectionLimit: vagas,
            quality: 0.8,
        });

        if (resultado.canceled) return;

        const fotosValidas = [];
        const formatosAceitos = ['image/jpeg', 'image/png', 'image/webp'];

        for (const foto of resultado.assets) {
            const tipo = foto.mimeType || 'image/jpeg';

            if (!formatosAceitos.includes(tipo)) {
                Alert.alert(
                    'Formato inválido',
                    'Use apenas imagens JPG, PNG ou WEBP.'
                );
                continue;
            }

            if (foto.fileSize && foto.fileSize > TAMANHO_MAXIMO) {
                Alert.alert(
                    'Imagem muito grande',
                    'Cada foto deve ter no máximo 5 MB.'
                );
                continue;
            }

            fotosValidas.push(foto);
        }

        setFotosSelecionadas((anteriores) =>
            [...anteriores, ...fotosValidas].slice(0, vagas)
        );
    }

    function removerFotoSelecionada(index) {
        setFotosSelecionadas((anteriores) =>
            anteriores.filter((_, i) => i !== index)
        );
    }

    async function removerFotoExistente(foto) {
        Alert.alert(
            'Remover foto',
            'Deseja realmente remover esta foto?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Remover',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(
                                `/animais/${anuncioEdicao.animal.id}/fotos/${foto.id}`
                            );

                            setFotosExistentes((anteriores) =>
                                anteriores.filter((item) => item.id !== foto.id)
                            );
                        } catch (error) {
                            Alert.alert('Erro', extrairMensagemErro(error));
                        }
                    },
                },
            ]
        );
    }

    async function enviarFotos(animalId) {
        for (const foto of fotosSelecionadas) {
            const formData = new FormData();

            formData.append('arquivo', {
                uri: foto.uri,
                name: foto.fileName || `animal-${Date.now()}.jpg`,
                type: foto.mimeType || 'image/jpeg',
            });

            await api.post(
                `/animais/${animalId}/fotos`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
        }
    }

    async function adicionarVacina() {
        if (!novaVacinaId) {
            Alert.alert('Selecione uma vacina', 'Escolha uma vacina cadastrada para continuar.');
            return;
        }
        const dataValida = (valor) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
            const data = new Date(`${valor}T00:00:00`);
            return !Number.isNaN(data.getTime()) && data.toISOString().slice(0, 10) === valor;
        };
        if (!dataValida(novaDataAplicacao) || !dataValida(novaDataValidade)) {
            Alert.alert('Datas inválidas', 'Informe as datas no formato AAAA-MM-DD.');
            return;
        }
        if (novaDataAplicacao > new Date().toISOString().slice(0, 10)) {
            Alert.alert('Data inválida', 'A data de aplicação não pode estar no futuro.');
            return;
        }
        if (novaDataValidade < novaDataAplicacao) {
            Alert.alert('Datas inválidas', 'A validade não pode ser anterior à data de aplicação.');
            return;
        }
        const vacina = catalogoVacinas.find((item) => String(item.id) === String(novaVacinaId));
        if (!vacina) {
            Alert.alert('Vacina não encontrada', 'Atualize a lista de vacinas e tente novamente.');
            return;
        }
        const dadosAtualizados = {
            vacinaId: vacina.id,
            vacinaNome: vacina.nome,
            dataAplicacao: novaDataAplicacao,
            dataValidade: novaDataValidade,
        };

        if (vacinaEmEdicao) {
            try {
                if (vacinaEmEdicao.id) {
                    const animalId = anuncioEdicao?.animal?.id;
                    const { data } = await api.put(
                        `/animais/${animalId}/vacinas/${vacinaEmEdicao.id}`,
                        dadosAtualizados
                    );
                    dadosAtualizados.vacinaNome = data.vacinaNome || vacina.nome;
                }
                setVacinasAnimal((anteriores) => anteriores.map((item) =>
                    item === vacinaEmEdicao || (vacinaEmEdicao.id && item.id === vacinaEmEdicao.id)
                        ? { ...item, ...dadosAtualizados }
                        : item
                ));
                setVacinaEmEdicao(null);
            } catch (error) {
                Alert.alert('Não foi possível atualizar a vacinação', extrairMensagemErro(error));
                return;
            }
        } else {
            setVacinasAnimal((anteriores) => [
                ...anteriores,
                { ...dadosAtualizados, id: null },
            ]);
        }

        setNovaVacinaId(null);
        setNovaDataAplicacao('');
        setNovaDataValidade('');
    }

    function editarVacina(registro) {
        setVacinaEmEdicao(registro);
        setNovaVacinaId(registro.vacinaId ?? registro.vacina?.id ?? null);
        setNovaDataAplicacao(registro.dataAplicacao || '');
        setNovaDataValidade(registro.dataValidade || '');
    }

    async function removerVacina(registro) {
        if (registro.id) {
            try {
                await api.delete(`/animais/${anuncioEdicao.animal.id}/vacinas/${registro.id}`);
            } catch (error) {
                Alert.alert('Não foi possível remover a vacina', extrairMensagemErro(error));
                return;
            }
        }
        setVacinasAnimal((anteriores) => anteriores.filter((item) => item !== registro));
        if (vacinaEmEdicao === registro) {
            setVacinaEmEdicao(null);
            setNovaVacinaId(null);
            setNovaDataAplicacao('');
            setNovaDataValidade('');
        }
    }

    async function salvarNovasVacinas(animalId) {
        for (let i = 0; i < vacinasAnimal.length; i += 1) {
            const registro = vacinasAnimal[i];
            if (registro.id) continue;
            const { data } = await api.post(`/animais/${animalId}/vacinas`, {
                vacinaId: registro.vacinaId,
                dataAplicacao: registro.dataAplicacao,
                dataValidade: registro.dataValidade,
            });
            // Guarda o ID retornado para evitar duplicação caso outra etapa do salvamento falhe.
            setVacinasAnimal((anteriores) => anteriores.map((item) =>
                item === registro ? { ...item, id: data.id, vacinaNome: data.vacinaNome || registro.vacinaNome } : item
            ));
        }
    }

    async function handleSalvar() {
        const novosErros = {};
        if (!nomeAnimal.trim()) novosErros.nomeAnimal = 'Informe o nome do animal.';
        if (!categoriaId) novosErros.categoriaId = 'Escolha uma categoria para o animal.';
        if (idade !== '' && Number.isNaN(Number(idade.replace(',', '.')))) novosErros.idade = 'Use apenas números. Ex.: 2';
        if (peso !== '' && Number.isNaN(Number(peso.replace(',', '.')))) novosErros.peso = 'Use apenas números. Ex.: 8.5';
        if (!titulo.trim()) novosErros.titulo = 'Dê um título ao anúncio.';
        if (!descricao.trim()) novosErros.descricao = 'Descreva o animal para quem quer adotar.';
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            Alert.alert('Faltam informações', 'Revise os campos destacados em vermelho e tente novamente.');
            return;
        }

        const bairroAnunciante =
            usuario?.endereco?.bairro || usuario?.bairro || '';

        const contatoAnunciante =
            usuario?.email || usuario?.telefone || '';

        if (!anuncioEdicao && (!bairroAnunciante || !contatoAnunciante)) {
            Alert.alert(
                'Complete seu cadastro',
                'Não encontramos seu bairro ou contato no seu cadastro. Verifique seus dados no Perfil antes de publicar.'
            );
            return;
        }

        setSalvando(true);

        try {
            let animalId;

            if (anuncioEdicao) {
                animalId = anuncioEdicao.animal.id;

                await api.put(`/animais/${animalId}`, {
                    nome: nomeAnimal,
                    porte,
                    sexo,
                    idade: Number(String(idade).replace(',', '.')),
                    peso: Number(String(peso).replace(',', '.')),
                    raca: raca.trim() || null,
                    categoriaId,
                    descricao,
                });

                await enviarFotos(animalId);
                await salvarNovasVacinas(animalId);

                await api.put(`/anuncios/${anuncioEdicao.id}`, {
                    titulo,
                    descricao,
                    status: anuncioEdicao.status,
                    idAnimal: animalId,
                    bairroAnunciante: anuncioEdicao.bairroAnunciante,
                    contatoAnunciante: anuncioEdicao.contatoAnunciante,
                });

                mostrar('Alterações salvas com sucesso!');
            } else {
                const animalRes = await api.post('/animais', {
                    nome: nomeAnimal,
                    porte,
                    sexo,
                    idade: Number(String(idade).replace(',', '.')),
                    peso: Number(String(peso).replace(',', '.')),
                    raca: raca.trim() || null,
                    categoriaId,
                    descricao,
                });

                animalId = animalRes.data.id;

                await enviarFotos(animalId);
                await salvarNovasVacinas(animalId);

                await api.post('/anuncios/cadastrar', {
                    titulo,
                    descricao,
                    status: 'DISPONIVEL',
                    idAnimal: animalId,
                    bairroAnunciante,
                    contatoAnunciante,
                });

                mostrar('Anúncio publicado! Ele já aparece para quem quer adotar.');
            }

            navigation.goBack();
        } catch (error) {
            Alert.alert('Não foi possível salvar', extrairMensagemErro(error));
        } finally {
            setSalvando(false);
        }
    }

    if (carregandoEdicao) {
        return (
            <View style={styles.centro} accessibilityLabel="Carregando anúncio">
                <ActivityIndicator size="large" color={cores.primaria} />
                <Text style={fonte.auxiliar}>Carregando dados do anúncio...</Text>
            </View>
        );
    }

    const totalFotos = fotosExistentes.length + fotosSelecionadas.length;

    return (
        <TelaComTeclado offset={headerHeight} contentContainerStyle={styles.container}>
            <Text style={styles.intro}>
                {anuncioEdicao
                    ? 'Atualize as informações abaixo. Os campos já vêm preenchidos com os dados atuais.'
                    : 'Preencha em 3 etapas. Campos com * são obrigatórios.'}
            </Text>

            <Secao titulo="1. Sobre o animal" descricao="Informações que ajudam o adotante a conhecer o animal.">
                <Campo
                    label="Nome do animal"
                    obrigatorio
                    placeholder="Ex.: Thor"
                    value={nomeAnimal}
                    onChangeText={(t) => { setNomeAnimal(t); if (erros.nomeAnimal) setErros((e) => ({ ...e, nomeAnimal: null })); }}
                    erro={erros.nomeAnimal}
                />

                {categorias.length > 0 ? (
                    <Opcoes
                        label="Categoria"
                        obrigatorio
                        ajuda="A categoria é o tipo do animal (ex.: Cachorro, Gato)."
                        opcoes={categorias.map((c) => ({ valor: c.id, rotulo: c.nome }))}
                        valor={categoriaId}
                        onChange={(v) => { setCategoriaId(v); setErros((e) => ({ ...e, categoriaId: null })); }}
                        erro={erros.categoriaId}
                    />
                ) : (
                    <View style={styles.avisoCategoria}>
                        <Ionicons name="information-circle" size={20} color={cores.info} />
                        <View style={{ flex: 1 }}>
                            <Text style={fonte.corpo}>Nenhuma categoria cadastrada ainda.</Text>
                            <Text style={fonte.auxiliar}>Crie uma categoria (ex.: Cachorro) para poder publicar o animal.</Text>
                            <Botao
                                titulo="Criar categoria"
                                variante="secundario"
                                icone="add"
                                onPress={() => navigation.navigate('Categorias')}
                                style={{ marginTop: 8 }}
                            />
                        </View>
                    </View>
                )}

                <Opcoes
                    label="Porte"
                    opcoes={['PEQUENO', 'MEDIO', 'GRANDE'].map((p) => ({ valor: p, rotulo: rotulo(p) }))}
                    valor={porte}
                    onChange={setPorte}
                />
                <Opcoes
                    label="Sexo"
                    opcoes={['MACHO', 'FEMEA'].map((s) => ({ valor: s, rotulo: rotulo(s) }))}
                    valor={sexo}
                    onChange={setSexo}
                />
                <Campo
                    label="Raça"
                    placeholder="Ex.: Labrador, Siamês, SRD"
                    value={raca}
                    maxLength={40}
                    onChangeText={setRaca}
                    ajuda="Se não souber a raça, pode deixar em branco."
                />

                <View style={styles.row}>
                    <Campo
                        style={{ flex: 1 }}
                        label="Idade (anos)"
                        placeholder="Ex.: 2"
                        keyboardType="numeric"
                        value={idade}
                        onChangeText={(t) => { setIdade(t); if (erros.idade) setErros((e) => ({ ...e, idade: null })); }}
                        erro={erros.idade}
                    />
                    <Campo
                        style={{ flex: 1 }}
                        label="Peso (kg)"
                        placeholder="Ex.: 8.5"
                        keyboardType="numeric"
                        value={peso}
                        onChangeText={(t) => { setPeso(t); if (erros.peso) setErros((e) => ({ ...e, peso: null })); }}
                        erro={erros.peso}
                    />
                </View>
            </Secao>

            <Secao
                titulo="2. Fotos do animal"
                descricao={`Fotos nítidas aumentam as chances de adoção. Até ${MAXIMO_FOTOS} fotos, JPG, PNG ou WEBP, de até 5 MB cada.`}
            >
                {fotosExistentes.length > 0 && (
                    <>
                        <Text style={styles.subLabel}>Fotos já publicadas</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {fotosExistentes.map((foto) => (
                                <View key={foto.id} style={styles.fotoContainer}>
                                    <Image source={{ uri: obterUrlFoto(foto) }} style={styles.foto} accessibilityLabel="Foto já publicada" />
                                    <TouchableOpacity
                                        style={styles.btnRemover}
                                        onPress={() => removerFotoExistente(foto)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Remover esta foto"
                                    >
                                        <Ionicons name="close" size={18} color="#FFF" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    </>
                )}

                {fotosSelecionadas.length > 0 && (
                    <>
                        <Text style={styles.subLabel}>Novas fotos (serão enviadas ao salvar)</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {fotosSelecionadas.map((foto, index) => (
                                <View key={`${foto.uri}-${index}`} style={styles.fotoContainer}>
                                    <Image source={{ uri: foto.uri }} style={styles.foto} accessibilityLabel="Nova foto selecionada" />
                                    <TouchableOpacity
                                        style={styles.btnRemover}
                                        onPress={() => removerFotoSelecionada(index)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Remover esta foto selecionada"
                                    >
                                        <Ionicons name="close" size={18} color="#FFF" />
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>
                    </>
                )}

                {totalFotos < MAXIMO_FOTOS && (
                    <Botao titulo="Adicionar fotos" variante="secundario" icone="camera-outline" onPress={selecionarFotos} style={{ marginTop: 8 }} />
                )}
                <Text style={styles.contadorFotos}>{totalFotos} de {MAXIMO_FOTOS} fotos</Text>
            </Secao>

            <Secao
                titulo="3. Saúde do animal — vacinação"
                descricao="Registre somente vacinas que já foram aplicadas e cujas datas você conhece. O aplicativo não trata este registro como comprovante de vacinação."
            >
                {catalogoVacinas.length > 0 ? (
                    <>
                        <Opcoes
                            label="Vacina aplicada"
                            opcoes={catalogoVacinas.map((v) => ({ valor: v.id, rotulo: v.nome }))}
                            valor={novaVacinaId}
                            onChange={setNovaVacinaId}
                            ajuda="A lista contém as vacinas cadastradas no sistema."
                        />
                        <Campo
                            label="Data da aplicação"
                            placeholder="AAAA-MM-DD"
                            value={novaDataAplicacao}
                            onChangeText={setNovaDataAplicacao}
                            autoCapitalize="none"
                        />
                        <Campo
                            label="Data de validade"
                            placeholder="AAAA-MM-DD"
                            value={novaDataValidade}
                            onChangeText={setNovaDataValidade}
                            autoCapitalize="none"
                            ajuda="Obrigatória pela API para registrar uma vacinação."
                        />
                        <Botao
                            titulo={vacinaEmEdicao ? 'Salvar vacinação' : 'Adicionar vacinação'}
                            variante="secundario"
                            icone={vacinaEmEdicao ? 'save-outline' : 'add-circle-outline'}
                            onPress={adicionarVacina}
                        />
                    </>
                ) : (
                    <Text style={fonte.auxiliar}>Não há vacinas cadastradas no sistema para selecionar.</Text>
                )}

                {vacinasAnimal.length > 0 ? (
                    <View style={{ marginTop: 14 }}>
                        <Text style={styles.subLabel}>Vacinas registradas</Text>
                        {vacinasAnimal.map((v, index) => (
                            <View key={v.id || `nova-${index}`} style={styles.vacinaLinha}>
                                <View style={{ flex: 1 }}>
                                    <Text style={fonte.corpo}>{v.vacinaNome || v.vacina?.nome || 'Vacina'}</Text>
                                    <Text style={fonte.auxiliar}>Aplicada em {v.dataAplicacao} · validade {v.dataValidade}</Text>
                                </View>
                                <TouchableOpacity onPress={() => editarVacina(v)} accessibilityRole="button" accessibilityLabel="Editar registro de vacinação" style={{ padding: 6 }}>
                                    <Ionicons name="create-outline" size={20} color={cores.primaria} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => removerVacina(v)} accessibilityRole="button" accessibilityLabel="Remover registro de vacinação" style={{ padding: 6 }}>
                                    <Ionicons name="trash-outline" size={20} color={cores.erro} />
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                ) : (
                    <Text style={[fonte.auxiliar, { marginTop: 10 }]}>Nenhum registro de vacinação informado. Isso não significa que o animal não tenha sido vacinado.</Text>
                )}
                <Text style={[fonte.auxiliar, { marginTop: 10 }]}>
                    A API atual não oferece campos para vacinas pendentes, carteira de vacinação, comprovantes ou histórico/observações de saúde. Esses dados não serão simulados nem armazenados em campos de outra finalidade.
                </Text>
            </Secao>

            <Secao titulo="4. Sobre o anúncio" descricao="O que a pessoa interessada verá na lista de adoção.">
                <Campo
                    label="Título do anúncio"
                    obrigatorio
                    placeholder="Ex.: Thor, cachorro dócil procura um lar"
                    value={titulo}
                    onChangeText={(t) => { setTitulo(t); if (erros.titulo) setErros((e) => ({ ...e, titulo: null })); }}
                    erro={erros.titulo}
                />
                <Campo
                    label="Descrição"
                    obrigatorio
                    multiline
                    placeholder="Temperamento, história, cuidados e necessidades do animal"
                    ajuda="Quanto mais detalhes, mais fácil encontrar o lar certo."
                    value={descricao}
                    onChangeText={(t) => { setDescricao(t); if (erros.descricao) setErros((e) => ({ ...e, descricao: null })); }}
                    erro={erros.descricao}
                />
            </Secao>

            <Botao
                titulo={anuncioEdicao ? 'Salvar alterações' : 'Publicar anúncio'}
                icone="checkmark"
                onPress={handleSalvar}
                carregando={salvando}
            />
            <Botao
                titulo="Cancelar"
                variante="texto"
                onPress={() => navigation.goBack()}
                desabilitado={salvando}
                style={{ marginTop: 6 }}
            />
        </TelaComTeclado>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16, backgroundColor: cores.fundo },
    centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: cores.fundo },
    intro: { ...fonte.corpo, color: cores.textoSecundario, marginBottom: 14 },
    row: { flexDirection: 'row', gap: 10 },
    subLabel: { ...fonte.label, marginBottom: 8, marginTop: 4 },
    fotoContainer: { position: 'relative', marginRight: 10, marginBottom: 8 },
    foto: { width: 112, height: 112, borderRadius: raio.md, backgroundColor: cores.neutroFundo },
    btnRemover: { position: 'absolute', top: 4, right: 4, backgroundColor: cores.erro, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
    contadorFotos: { ...fonte.auxiliar, marginTop: 8 },
    vacinaLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: cores.bordaSuave },
    avisoCategoria: { flexDirection: 'row', gap: 10, backgroundColor: cores.infoFundo, padding: 12, borderRadius: raio.md, marginBottom: 14 },
});
