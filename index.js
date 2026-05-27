const BASE_URL = "https://fakestoreapi.com";
const [, , method, resource, ...extras] = process.argv;

const log = (data) => console.log(JSON.stringify(data, null, 2));

const handleError = (msg) => {
  console.error(`Error: ${msg}`);
  process.exit(1);
};

async function getProducts(resource) {
  const url = `${BASE_URL}/${resource}`;
  const res = await fetch(url);

  if (!res.ok) handleError(`No se pudo obtener: ${url} (status ${res.status})`);

  const data = await res.json();
  log(data);
}

async function createProduct(extras) {
  const [title, price, category] = extras;

  if (!title || !price || !category) {
    handleError("Faltan datos. Uso: npm run start POST products <title> <price> <category>");
  }

  const newProduct = {
    title,
    price: Number(price),
    category,
    description: `Producto creado vía CLI`,
    image: "https://fakestoreapi.com/img/placeholder.jpg",
  };

  const res = await fetch(`${BASE_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newProduct),
  });

  if (!res.ok) handleError(`No se pudo crear el producto (status ${res.status})`);

  const data = await res.json();
  console.log("PRODUCTO CREADO:");
  log(data);
}

async function deleteProduct(resource) {
  const [, productId] = resource.split("/");

  if (!productId) handleError("Especificá el ID. Uso: npm run start DELETE products/<id>");

  const res = await fetch(`${BASE_URL}/products/${productId}`, {
    method: "DELETE",
  });

  if (!res.ok) handleError(`No se pudo eliminar el producto ${productId} (status ${res.status})`);

  const data = await res.json();
  console.log(`PRODUCTO ${productId} ELIMINADO:`);
  log(data);
}

async function main() {
  if (!method || !resource) {
    console.log(`
    FakeStore CLI - Uso:
  npm run start GET products
  npm run start GET products/<id>
  npm run start POST products <title> <price> <category>
  npm run start DELETE products/<id>
    `);
    process.exit(0);
  }

  const methodUpper = method.toUpperCase();

  switch (methodUpper) {
    case "GET":
      await getProducts(resource);
      break;

    case "POST":
      await createProduct(extras);
      break;

    case "DELETE":
      await deleteProduct(resource);
      break;

    default:
      handleError(`Método desconocido: "${method}". Usá GET, POST o DELETE.`);
  }
}

main().catch((err) => handleError(err.message));
