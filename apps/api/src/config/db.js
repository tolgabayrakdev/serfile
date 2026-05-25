import knex from 'knex'
import config from './index.js'

const db = knex({
  client: 'pg',
  connection: config.db,
  migrations: {
    directory: new URL('../../db/migrations', import.meta.url).pathname,
    tableName: 'knex_migrations',
  },
})

export default db
