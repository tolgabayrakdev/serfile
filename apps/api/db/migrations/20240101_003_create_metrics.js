export const up = (knex) =>
  knex.schema.createTable('metrics', (table) => {
    table.increments('id').primary()
    table.integer('server_id').notNullable().references('id').inTable('servers').onDelete('CASCADE')
    table.decimal('cpu_usage', 5, 2).notNullable()
    table.decimal('ram_usage', 5, 2).notNullable()
    table.decimal('disk_usage', 5, 2).notNullable()
    table.bigInteger('uptime').notNullable()
    table.timestamp('recorded_at').notNullable().defaultTo(knex.fn.now())
    table.index(['server_id', 'recorded_at'])
  })

export const down = (knex) => knex.schema.dropTable('metrics')
