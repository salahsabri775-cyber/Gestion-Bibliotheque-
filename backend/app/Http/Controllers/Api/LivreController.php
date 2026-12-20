<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livre;
use App\Http\Requests\StoreLivreRequest;
use App\Http\Requests\UpdateLivreRequest;
use App\Http\Resources\LivreResource;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    // Consulter tous les livres
    public function index()
    {
        return LivreResource::collection(Livre::all());
    }

    // Consulter un livre par ID
    public function show($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        return new LivreResource($livre);
    }

    // Ajouter un livre
    public function store(StoreLivreRequest $request)
    {
        $livre = Livre::create($request->validated());

        return response()->json([
            'message' => 'Livre ajouté avec succès',
            'data' => new LivreResource($livre)
        ], 201);
    }

    // Modification complète (PUT)
    public function update(UpdateLivreRequest $request, $id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $livre->update($request->validated());

        return response()->json([
            'message' => 'Livre modifié avec succès',
            'data' => new LivreResource($livre)
        ], 200);
    }

    // Modification partielle (PATCH)
    public function partialUpdate(Request $request, $id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $validated = $request->validate([
            'titre' => 'sometimes|required|string|max:255',
            'auteur' => 'sometimes|required|string|max:150',
            'prix' => 'sometimes|required|numeric|min:0',
            'quantite' => 'sometimes|required|integer|min:0',
        ]);

        if (empty($validated)) {
            return response()->json([
                'message' => 'Aucune donnée à modifier'
            ], 422);
        }

        $livre->update($validated);

        return response()->json([
            'message' => 'Livre modifié partiellement avec succès',
            'data' => new LivreResource($livre)
        ], 200);
    }

    // Supprimer un livre
    public function destroy($id)
    {
        $livre = Livre::find($id);

        if (!$livre) {
            return response()->json([
                'message' => 'Livre introuvable'
            ], 404);
        }

        $livre->delete();

        return response()->json([
            'message' => 'Livre supprimé avec succès'
        ], 200);
    }
}
