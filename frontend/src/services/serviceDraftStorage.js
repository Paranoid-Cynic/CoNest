const databaseName = 'conest-worker-service-drafts'
const objectStoreName = 'drafts'
const databaseVersion = 1

const openDatabase = () => new Promise((resolve, reject) => {
  if (!globalThis.indexedDB) {
    reject(new Error('This browser does not support local draft storage.'))
    return
  }

  const request = globalThis.indexedDB.open(databaseName, databaseVersion)
  let settled = false

  request.onupgradeneeded = () => {
    const database = request.result
    if (!database.objectStoreNames.contains(objectStoreName)) {
      database.createObjectStore(objectStoreName, { keyPath: 'key' })
    }
  }
  request.onsuccess = () => {
    const database = request.result
    database.onversionchange = () => database.close()
    if (settled) {
      database.close()
      return
    }
    settled = true
    resolve(database)
  }
  request.onerror = () => {
    if (settled) return
    settled = true
    reject(request.error || new Error('Unable to open local draft storage.'))
  }
  request.onblocked = () => {
    if (settled) return
    settled = true
    reject(new Error('Local draft storage is blocked by another open page.'))
  }
})

const runTransaction = async (mode, requestAction) => {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    let transaction
    try {
      transaction = database.transaction(objectStoreName, mode)
    } catch (error) {
      database.close()
      reject(error)
      return
    }
    let result
    let settled = false

    const fail = (error) => {
      if (settled) return
      settled = true
      database.close()
      reject(error || new Error('Unable to access local draft storage.'))
    }

    let request
    try {
      request = requestAction(transaction.objectStore(objectStoreName))
    } catch (error) {
      fail(error)
      return
    }

    request.onsuccess = () => { result = request.result }
    request.onerror = () => fail(request.error)
    transaction.oncomplete = () => {
      if (settled) return
      settled = true
      database.close()
      resolve(result)
    }
    transaction.onerror = () => fail(transaction.error)
    transaction.onabort = () => fail(transaction.error)
  })
}

export const loadServiceDraft = (key) => runTransaction('readonly', (store) => store.get(key))

export const saveServiceDraft = (key, draft) => runTransaction('readwrite', (store) => (
  store.put({ key, draft, updatedAt: Date.now() })
))

export const clearServiceDraft = (key) => runTransaction('readwrite', (store) => store.delete(key))
