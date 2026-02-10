package service

import (
	"errors"
	"github.com/yerkebulan111/movie_smn/internal/model"
	"github.com/yerkebulan111/movie_smn/internal/repository"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ReviewService struct {
	reviewRepo *repository.ReviewRepository
	movieRepo  *repository.MovieRepository
}

func NewReviewService(reviewRepo *repository.ReviewRepository, movieRepo *repository.MovieRepository) *ReviewService {
	return &ReviewService{
		reviewRepo: reviewRepo,
		movieRepo:  movieRepo,
	}
}

func (s *ReviewService) CreateReview(movieID primitive.ObjectID, req *model.CreateReviewRequest, userID primitive.ObjectID, username string) (*model.Review, error) {
	// Validate rating
	if req.Rating < 1 || req.Rating > 10 {
		return nil, errors.New("rating must be between 1 and 10")
	}

	// Check if movie exists
	_, err := s.movieRepo.FindByID(movieID)
	if err != nil {
		return nil, errors.New("movie not found")
	}

	review := &model.Review{
		User:     userID,
		Movie:    movieID,
		Username: username,
		Rating:   req.Rating,
		Comment:  req.Comment,
	}

	if err := s.reviewRepo.Create(review); err != nil {
		return nil, err
	}

	// Add review to movie
	if err := s.movieRepo.AddReview(movieID, review.ID); err != nil {
		return nil, err
	}

	// Update movie ranking
	avgRating, err := s.reviewRepo.GetAverageRating(movieID)
	if err == nil {
		s.movieRepo.UpdateRanking(movieID, avgRating)
	}

	return review, nil
}

func (s *ReviewService) GetMovieReviews(movieID primitive.ObjectID) ([]*model.Review, error) {
	return s.reviewRepo.FindByMovieID(movieID)
}

func (s *ReviewService) DeleteReview(reviewID primitive.ObjectID, userID primitive.ObjectID) error {
	review, err := s.reviewRepo.FindByID(reviewID)
	if err != nil {
		return err
	}

	// Check if user is the owner
	if review.User != userID {
		return errors.New("unauthorized to delete this review")
	}

	// Remove review from movie
	if err := s.movieRepo.RemoveReview(review.Movie, reviewID); err != nil {
		return err
	}

	// Delete review
	if err := s.reviewRepo.Delete(reviewID); err != nil {
		return err
	}

	// Update movie ranking
	avgRating, err := s.reviewRepo.GetAverageRating(review.Movie)
	if err == nil {
		s.movieRepo.UpdateRanking(review.Movie, avgRating)
	}

	return nil
}