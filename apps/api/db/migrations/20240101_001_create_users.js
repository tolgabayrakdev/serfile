export const up = (knex) =>
  knex.schema.createTable('users', (table) => {
    table.increments('id').primary()
    table.string('email', 255).notNullable().unique()
    table.string('password_hash', 255).notNullable()
    table.timestamps(true, true)
  })

export const down = (knex) => knex.schema.dropTable('users')
