// ==================================================
// SISTEMA COMPLETO DO BLUEDDIT
// ==================================================

let estadoApp = {
    paginaAtual: 'home',
    postAtual: null
};

document.addEventListener('DOMContentLoaded', function() {
    inicializarBlueddit();
});

function inicializarBlueddit() {
    carregarPosts();
    configurarNavegacao();
    configurarEventListeners();
}

// ==================================================
// CARREGAMENTO DE POSTS
// ==================================================

function carregarPosts() {
    const container = document.getElementById('posts-container');
    
    if (estadoApp.paginaAtual === 'home') {
        exibirListaPosts();
    } else if (estadoApp.paginaAtual === 'post') {
        exibirPostIndividual(estadoApp.postAtual);
    }
}

function exibirListaPosts() {
    const container = document.getElementById('posts-container');
    
    container.innerHTML = postsData.map(post => `
        <article class="post-feed-item" data-post-id="${post.id}">
            <div class="post-feed-header">
                <div>
                    <span class="post-feed-author">${post.autor}</span>
                    ${post.comunidade ? `<span class="post-feed-community">${post.comunidade}</span>` : ''}
                </div>
                <span class="post-time">${post.timestamp}</span>
            </div>
            <h3 class="post-feed-title">${post.titulo}</h3>
            <p class="post-feed-excerpt">${post.conteudo.substring(0, 150)}...</p>
            <div class="post-feed-actions">
                <span class="upvote-count">⬆️ ${post.upvotes}</span>
                <span class="comment-count">💬 ${post.comentarios} comentários</span>
                ${post.tags.map(tag => `<span class="post-tag">#${tag}</span>`).join('')}
            </div>
        </article>
    `).join('');

    // Adicionar event listeners aos posts
    document.querySelectorAll('.post-feed-item').forEach(item => {
        item.addEventListener('click', function() {
            const postId = parseInt(this.getAttribute('data-post-id'));
            abrirPostIndividual(postId);
        });
    });
}

function abrirPostIndividual(postId) {
    const post = postsData.find(p => p.id === postId);
    if (post) {
        estadoApp.paginaAtual = 'post';
        estadoApp.postAtual = post;
        carregarPosts();
        atualizarInterface();
    }
}

function exibirPostIndividual(post) {
    const container = document.getElementById('post-full-content');
    
    container.innerHTML = `
        <button class="btn-back" onclick="voltarParaHome()">← Voltar para o feed</button>
        
        <article class="post-full">
            <div class="post-full-header">
                <div>
                    <span class="post-feed-author">${post.autor}</span>
                    ${post.comunidade ? `<span class="post-feed-community">${post.comunidade}</span>` : ''}
                    <span class="post-time">${post.timestamp}</span>
                </div>
            </div>
            <h1 class="post-full-title">${post.titulo}</h1>
            <div class="post-full-content">
                ${post.conteudo.split('\n').map(para => `<p>${para}</p>`).join('')}
            </div>
            <div class="post-actions">
                <button class="action-btn upvote">⬆️ ${post.upvotes}</button>
                <button class="action-btn comment">💬 ${post.comentarios} comentários</button>
                <button class="action-btn share">📤 Partilhar</button>
            </div>
        </article>

        <!-- Seção de comentários com os comentários reais -->
        <section class="comments-section">
            <h3>Comentários (${post.comentarios})</h3>
            <div class="new-comment">
                <textarea placeholder="Adicione um comentário..." class="comment-input"></textarea>
                <button class="btn-submit">Comentar</button>
            </div>
            <div class="comments-list" id="comments-list-${post.id}">
                ${post.comentariosData && post.comentariosData.length > 0 ? 
                    renderizarComentarios(post.comentariosData) : 
                    '<p class="no-comments">Seja o primeiro a comentar!</p>'
                }
            </div>
        </section>
    `;

    function configurarEventListenersPostIndividual(postId) {
    const post = postsData.find(p => p.id === postId);
    
    // Sistema de upvote/downvote para o post
    const btnUpvote = document.querySelector('.post-actions .upvote');
    if (btnUpvote) {
        btnUpvote.addEventListener('click', function() {
            const contador = this.textContent.match(/\d+/);
            if (contador) {
                const novoValor = parseInt(contador[0]) + 1;
                this.textContent = this.textContent.replace(contador[0], novoValor);
                post.upvotes = novoValor;
            }
        });
    }

    // Sistema de upvote para comentários
    document.querySelectorAll('.comment-actions .upvote').forEach(botao => {
        botao.addEventListener('click', function() {
            const comentarioId = parseInt(this.closest('.comment').getAttribute('data-comment-id'));
            const comentario = post.comentariosData.find(c => c.id === comentarioId);
            
            if (comentario) {
                const contador = this.textContent.match(/\d+/);
                if (contador) {
                    const novoValor = parseInt(contador[0]) + 1;
                    this.textContent = this.textContent.replace(contador[0], novoValor);
                    comentario.upvotes = novoValor;
                }
            }
        });
    });

    // Botão de enviar novo comentário
    const btnEnviar = document.querySelector('.btn-submit');
    const areaComentario = document.querySelector('.comment-input');
    
    btnEnviar.addEventListener('click', function() {
        const texto = areaComentario.value.trim();
        
        if (texto) {
            adicionarNovoComentario(postId, texto);
            areaComentario.value = '';
        } else {
            alert('Por favor, escreva um comentário antes de enviar.');
        }
    });

    // Permitir enviar com Ctrl+Enter
    areaComentario.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.ctrlKey) {
            btnEnviar.click();
        }
    });

    // Botões de responder
    document.querySelectorAll('.action-btn.reply').forEach(botao => {
        botao.addEventListener('click', function() {
            const comentarioId = parseInt(this.closest('.comment').getAttribute('data-comment-id'));
            const comentario = post.comentariosData.find(c => c.id === comentarioId);
            
            if (comentario) {
                const resposta = prompt(`Respondendo a ${comentario.autor}:`);
                if (resposta) {
                    // Em uma implementação real, isso seria salvo
                    alert(`Resposta para ${comentario.autor} enviada!\n\n"${resposta}"`);
                }
            }
        });
    });
}

// Função para adicionar novo comentário
function adicionarNovoComentario(postId, texto) {
    const post = postsData.find(p => p.id === postId);
    
    if (post) {
        const novoComentario = {
            id: Date.now(), // ID único baseado no timestamp
            autor: "usuário_atual", // Em uma implementação real, pegaria do login
            timestamp: "agora mesmo",
            conteudo: texto,
            upvotes: 1,
            respostas: []
        };
        
        // Adicionar ao array de comentários
        if (!post.comentariosData) {
            post.comentariosData = [];
        }
        post.comentariosData.unshift(novoComentario);
        
        // Atualizar contador
        post.comentarios += 1;
        
        // Atualizar a interface
        exibirPostIndividual(post);
        
        // Feedback
        mostrarFeedback('Comentário adicionado com sucesso!');
    }
}

// Função de feedback
function mostrarFeedback(mensagem) {
    // Criar elemento de feedback temporário
    const feedback = document.createElement('div');
    feedback.textContent = mensagem;
    feedback.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #238636;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 1000;
        font-weight: bold;
    `;
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
        feedback.remove();
    }, 3000);
}
}

// Nova função para renderizar comentários
function renderizarComentarios(comentariosData) {
    return comentariosData.map(comentario => `
        <div class="comment" data-comment-id="${comentario.id}">
            <div class="comment-header">
                <span class="comment-author">${comentario.autor}</span>
                <span class="comment-time">${comentario.timestamp}</span>
            </div>
            <div class="comment-content">
                <p>${comentario.conteudo}</p>
            </div>
            <div class="comment-actions">
                <button class="action-btn upvote">⬆️ ${comentario.upvotes}</button>
                <button class="action-btn reply">Responder</button>
                ${comentario.respostas && comentario.respostas.length > 0 ? 
                    `<button class="action-btn expand">+ ${comentario.respostas.length} respostas</button>` : 
                    ''
                }
            </div>
        </div>
    `).join('');
}

function voltarParaHome() {
    estadoApp.paginaAtual = 'home';
    estadoApp.postAtual = null;
    carregarPosts();
    atualizarInterface();
}

// ==================================================
// NAVEGAÇÃO
// ==================================================

function configurarNavegacao() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pagina = this.getAttribute('data-page');
            
            // Atualizar navegação ativa
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Mudar página
            estadoApp.paginaAtual = pagina;
            atualizarInterface();
        });
    });
}

function atualizarInterface() {
    // Mostrar/ocultar páginas
    document.getElementById('home-page').classList.toggle('hidden', estadoApp.paginaAtual !== 'home');
    document.getElementById('post-page').classList.toggle('hidden', estadoApp.paginaAtual !== 'post');
    
    // Atualizar título da página
    if (estadoApp.paginaAtual === 'post' && estadoApp.postAtual) {
        document.title = `${estadoApp.postAtual.titulo} - Blueddit`;
    } else {
        document.title = 'Blueddit - O Fórum das Conspirações';
    }
}