export const typeDefs = `
    """
    Authentication payload returned after a successful login.
    Contains JWT access token and related metadata.
    """
    type LoginResponse {
        "The username used for login"
        username: String!
        "The access token generated for the authenticated user"
        access_token: String!
        "The type of authentication token (typically Bearer)"
        token_type: String!
        "Time remaining until the access token expires"
        expires_in: String!
    }

    """
    Represents a todo item stored in MariaDB todoitems table
    """
    type TodoItem {
        "Unique identifier (UUID)"
        id: ID!
        "Required task title"
        title: String!
        "Optional task description"
        description: String
        "Task state: todo, doing, or done"
        state: String!
        "Optional due date (ISO string)"
        dueDate: String
        "Creation timestamp (ISO string)"
        createdAt: String!
        "Last update timestamp (ISO string)"
        updatedAt: String!
    }

    """
    Root query type defining the available read operations
    """
    type Query {
        """
        Retrieve all todo items. Optional state filter: todo | doing | done.
        Requires a valid Bearer access token.
        """
        getAllTodos(state: String): [TodoItem!]!

        """
        Retrieve a specific todo by id.
        Requires a valid Bearer access token.
        """
        getTodoById(id: ID!): TodoItem
    }

    """
    Root mutation type defining operations that modify data.
    """
    type Mutation {
        """
        Authenticate a user and return an access token.
        """
        login(username: String!, password: String!): LoginResponse!

        """
        Add a new todo item to MariaDB.
        Requires a valid Bearer access token.
        """
        addTodo(
            title: String!
            description: String
            state: String
            dueDate: String
        ): TodoItem!

        """
        Update an existing todo item.
        Requires a valid Bearer access token.
        """
        updateTodo(
            id: ID!
            title: String
            description: String
            state: String
            dueDate: String
        ): TodoItem!

        """
        Delete a todo item by id. Returns true if deleted.
        Requires a valid Bearer access token.
        """
        deleteTodo(id: ID!): Boolean!
    }
`
