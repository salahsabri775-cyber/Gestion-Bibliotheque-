
const API_URL = "http://127.0.0.1:8000/api/livres";

const form = document.getElementById("livreForm");
const table = document.getElementById("livresTable");
const message = document.getElementById("message");

// Afficher un message
function showMessage(text, type = "success") {
    message.innerHTML = `
        <div class="alert alert-${type}">
            ${text}
        </div>
    `;
}

// Charger tous les livres
async function getLivres() {
    try {
        const response = await fetch(API_URL, {
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("Erreur de chargement");
        }

        const result = await response.json();

        const livres = result.data;

        table.innerHTML = "";

        livres.forEach(livre => {
            table.innerHTML += `
                <tr>
                    <td>${livre.id}</td>
                    <td>${livre.titre}</td>
                    <td>${livre.auteur}</td>
                    <td>${livre.prix}</td>
                    <td>${livre.quantite}</td>

                    <td>
                        <button class="btn btn-warning btn-sm"
                            onclick="editLivre(${livre.id})">
                            Modifier
                        </button>

                        <button class="btn btn-danger btn-sm"
                            onclick="deleteLivre(${livre.id})">
                            Supprimer
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Ajouter ou modifier un livre
form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("livreId").value;

    const livre = {
        titre: document.getElementById("titre").value.trim(),
        auteur: document.getElementById("auteur").value.trim(),
        prix: document.getElementById("prix").value,
        quantite: document.getElementById("quantite").value
    };

    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(livre)
        });

        const result = await response.json();

        if (!response.ok) {
            const errors = result.errors
                ? Object.values(result.errors).flat().join("<br>")
                : result.message;

            showMessage(errors, "danger");
            return;
        }

        showMessage(result.message || "Opération réussie");

        resetForm();
        getLivres();

    } catch (error) {
        showMessage("Impossible de contacter le serveur", "danger");
    }
});

// Préparer la modification
async function editLivre(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("Livre introuvable");
        }

        const result = await response.json();
        const livre = result.data;

        document.getElementById("livreId").value = livre.id;
        document.getElementById("titre").value = livre.titre;
        document.getElementById("auteur").value = livre.auteur;
        document.getElementById("prix").value = livre.prix;
        document.getElementById("quantite").value = livre.quantite;

        document.getElementById("submitBtn").textContent = "Modifier";

        window.scrollTo(0, 0);

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Supprimer un livre
async function deleteLivre(id) {
    if (!confirm("Voulez-vous vraiment supprimer ce livre ?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        showMessage(result.message);
        getLivres();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Réinitialiser le formulaire
function resetForm() {
    form.reset();
    document.getElementById("livreId").value = "";
    document.getElementById("submitBtn").textContent = "Ajouter";
}

// Charger les livres au démarrage
getLivres();
