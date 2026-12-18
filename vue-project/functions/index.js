// Cloud Function: roda no servidor do Firebase, não no navegador.
// Sempre que um produto novo é criado sem data de criação, grava a data nele.
//
// Hoje o app já envia criadoEm com serverTimestamp(), então esta função é uma garantia.
// Publicar funções exige o plano Blaze. Se o projeto passar para o Blaze, dá para tirar
// o criadoEm de criarProduto (src/services/produtos.ts) e deixar só a função cuidar disso.
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { setGlobalOptions } from 'firebase-functions/v2'
import { initializeApp } from 'firebase-admin/app'
import { FieldValue } from 'firebase-admin/firestore'

initializeApp()

// Mesma região do banco (São Paulo). Troque se o seu Firestore estiver em outra.
setGlobalOptions({ region: 'southamerica-east1', maxInstances: 5 })

export const registrarCriacaoProduto = onDocumentCreated(
  'usuarios/{uid}/produtos/{produtoId}',
  async (evento) => {
    const snapshot = evento.data
    if (!snapshot || snapshot.get('criadoEm')) return // já tem data, nada a fazer

    // O Admin SDK ignora as regras de segurança, então pode gravar este campo
    await snapshot.ref.update({ criadoEm: FieldValue.serverTimestamp() })
  },
)
