export const up = (knex) =>
  knex.schema.createTable('servers', (table) => {
    table.increments('id').primary()
    table.string('name', 255).notNullable()
    table.string('hostname', 255).notNullable()
    table.uuid('api_key').notNullable().unique()
    table.enu('status', ['online', 'offline']).notNullable().defaultTo('offline')
    table.timestamp('last_seen').nullable()
    table.timestamps(true, true)
  })

export const down = (knex) => knex.schema.dropTable('servers')
